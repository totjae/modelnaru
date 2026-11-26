import { type Citations, emptyCitations } from './chat-citations.js';
import {
  Controller,
  Get,
  HttpException,
  Injectable,
  Param,
  Query,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import {
  AuthenticatedSessionGuard,
  type AuthenticatedRequest,
} from './auth.guard.js';
import type { ChatPrincipal } from './chats.repository.js';
import { DatabaseService } from './database.service.js';
import type { ServerResponse } from 'node:http';

function fail(code: string, status = 400): never {
  throw new HttpException({ error: { code, message: code } }, status);
}
export function parseExport(query: Record<string, unknown>) {
  if (
    Object.keys(query).some(
      (k) => !['format', 'includeSystemPrompt'].includes(k),
    ) ||
    (query.format !== undefined &&
      !['markdown', 'json'].includes(query.format as string)) ||
    (query.includeSystemPrompt !== undefined &&
      !['true', 'false'].includes(query.includeSystemPrompt as string))
  )
    fail('CHAT_INPUT_INVALID');
  return {
    format: (query.format ?? 'markdown') as 'markdown' | 'json',
    includeSystemPrompt: query.includeSystemPrompt === 'true',
  };
}
export interface ExportDocument {
  format: 'modelnaru.conversation';
  version: 1;
  exportedAt: string;
  conversation: {
    title: string;
    createdAt: Date;
    updatedAt: Date;
    systemPrompt?: string;
  };
  messages: {
    role: string;
    status: string;
    content: string;
    citations?: Citations;
    createdAt: Date;
    completedAt: Date | null;
    model: { provider: string | null; id: string | null } | null;
    usage: { inputTokens: number | null; outputTokens: number | null };
    attachments: {
      name: string;
      mediaType: string;
      fileKind: string;
      byteSize: number;
      status: string;
      expiresAt: Date | null;
    }[];
  }[];
}
export function exportFilename(
  title: string,
  format: 'markdown' | 'json',
  date = new Date(),
) {
  const clean =
    Array.from(
      title
        .normalize('NFC')
        .replace(/[\p{Cc}\p{Cf}<>:"/\\|?*]/gu, '')
        .trim()
        .replace(/[. ]+$/u, ''),
    )
      .slice(0, 80)
      .join('') || 'conversation';
  return `modelnaru-${date.toISOString().slice(0, 10)}-${clean}.${format === 'markdown' ? 'md' : 'json'}`;
}
export function serializeExport(
  doc: ExportDocument,
  format: 'markdown' | 'json',
) {
  const quote = (text: string) =>
    text
      .replace(/\r\n?/g, '\n')
      .split('\n')
      .map((line) => `> ${line}`)
      .join('\n');
  const inline = (text: string) =>
    text.replace(/[\r\n\p{Cc}]/gu, ' ').replace(/[\\`*_{}[\]()<>#!|]/g, '\\$&');
  const body =
    format === 'json'
      ? JSON.stringify(doc, null, 2) + '\n'
      : [
          `# ${inline(doc.conversation.title)}`,
          `내보낸 시각: ${doc.exportedAt}`,
          `대화 생성: ${doc.conversation.createdAt.toISOString()} · 수정: ${doc.conversation.updatedAt.toISOString()}`,
          ...(doc.conversation.systemPrompt === undefined
            ? []
            : ['## 시스템 프롬프트', quote(doc.conversation.systemPrompt)]),
          ...doc.messages.flatMap((m, i) => [
            `## ${i + 1}. ${m.role === 'user' ? '사용자' : 'AI'} · ${inline(m.status)}`,
            `시각: ${m.createdAt.toISOString()}${m.model ? ` · 모델: ${inline(m.model.provider ?? '')} / ${inline(m.model.id ?? '')}` : ''}`,
            `토큰: 입력 ${m.usage.inputTokens ?? '미제공'} · 출력 ${m.usage.outputTokens ?? '미제공'}`,
            ...m.attachments.map(
              (a) =>
                `첨부: ${inline(a.name)} (${inline(a.mediaType)}, ${a.byteSize} bytes, ${inline(a.status)})`,
            ),
            quote(m.content),
            ...(m.citations?.sources.length
              ? [
                  '### 출처',
                  ...m.citations.sources.map(
                    (c, i) =>
                      `${i + 1}. [${inline(c.title)}](<${c.url.replaceAll('<', '%3C').replaceAll('>', '%3E')}>)`,
                  ),
                ]
              : []),
            ...(m.citations?.truncated
              ? ['출처 일부는 저장 한도를 초과하여 생략되었습니다.']
              : []),
          ]),
        ].join('\n\n') + '\n';
  if (Buffer.byteLength(body, 'utf8') > 16 * 1024 * 1024)
    fail('CHAT_EXPORT_TOO_LARGE', 413);
  return body;
}

@Injectable()
export class ChatExportRepository {
  constructor(private readonly database: DatabaseService) {}
  async read(
    principal: ChatPrincipal,
    id: string,
    includeSystemPrompt: boolean,
    signal?: AbortSignal,
  ): Promise<ExportDocument> {
    const check = () => signal?.throwIfAborted();
    try {
      return await this.database
        .getClient()
        .begin('isolation level repeatable read read only', async (sql) => {
          check();
          await sql`SELECT set_config('statement_timeout','3000',true)`;
          const [c] = await sql<
            {
              title: string;
              createdAt: Date;
              updatedAt: Date;
              systemPrompt: string;
              activeBranchId: string;
            }[]
          >`
          SELECT title,created_at AS "createdAt",updated_at AS "updatedAt",CASE WHEN ${includeSystemPrompt} THEN system_prompt ELSE '' END AS "systemPrompt",active_branch_id AS "activeBranchId"
          FROM conversations WHERE id=${id} AND user_id IS NOT DISTINCT FROM ${principal.type === 'user' ? principal.id : null}::uuid
            AND guest_id IS NOT DISTINCT FROM ${principal.type === 'guest' ? principal.id : null}::uuid`;
          if (!c) fail('CHAT_NOT_FOUND', 404);
          const [busy] = await sql<
            { busy: boolean }[]
          >`SELECT EXISTS(SELECT 1 FROM chat_jobs WHERE conversation_id=${id} AND status IN ('queued','pending','streaming'))
          OR EXISTS(SELECT 1 FROM messages WHERE conversation_id=${id} AND status IN ('pending','streaming')) AS busy`;
          if (busy?.busy) fail('CHAT_CONVERSATION_BUSY', 409);
          check();
          const visible = await sql<{ id: string; bytes: number }[]>`
          WITH RECURSIVE path AS (
            SELECT b.id,b.parent_branch_id,b.forked_from_message_id,NULL::integer AS before_sequence FROM conversation_branches b WHERE b.id=${c.activeBranchId} AND b.conversation_id=${id}
            UNION ALL SELECT p.id,p.parent_branch_id,p.forked_from_message_id,LEAST(child.before_sequence,fork.sequence_number)
            FROM path child JOIN conversation_branches p ON p.id=child.parent_branch_id AND p.conversation_id=${id}
            JOIN messages fork ON fork.id=child.forked_from_message_id AND fork.conversation_id=${id}
          ) SELECT m.id,octet_length(m.content)+octet_length(m.citations::text) AS bytes FROM path JOIN messages m ON m.branch_id=path.id AND m.conversation_id=${id}
          WHERE (path.before_sequence IS NULL OR m.sequence_number<path.before_sequence) AND m.role IN ('user','assistant')
          ORDER BY m.sequence_number,m.id LIMIT 10001`;
          if (
            visible.length > 10000 ||
            visible.reduce(
              (n, m) => n + m.bytes,
              Buffer.byteLength(c.systemPrompt, 'utf8'),
            ) >
              8 * 1024 * 1024
          )
            fail('CHAT_EXPORT_TOO_LARGE', 413);
          const ids = visible.map((m) => m.id);
          check();
          const rows = ids.length
            ? await sql<
                {
                  id: string;
                  role: string;
                  status: string;
                  content: string;
                  citations?: Citations;
                  createdAt: Date;
                  completedAt: Date | null;
                  provider: string | null;
                  model: string | null;
                  inputTokens: number | null;
                  outputTokens: number | null;
                }[]
              >`
          SELECT id,role,status,content,citations,created_at AS "createdAt",completed_at AS "completedAt",provider_template_id_snapshot AS provider,model_id_snapshot AS model,input_tokens AS "inputTokens",output_tokens AS "outputTokens"
          FROM messages WHERE id IN ${sql(ids)} AND conversation_id=${id} ORDER BY sequence_number,id`
            : [];
          check();
          const attachments = ids.length
            ? await sql<
                {
                  messageId: string;
                  name: string;
                  mediaType: string;
                  fileKind: string;
                  byteSize: number;
                  status: string;
                  expiresAt: Date | null;
                }[]
              >`
          SELECT r.message_id AS "messageId",a.original_name AS name,a.media_type AS "mediaType",a.file_kind AS "fileKind",a.byte_size AS "byteSize",a.status,a.expires_at AS "expiresAt"
          FROM message_attachment_references r JOIN attachments a ON a.id=r.attachment_id AND a.conversation_id=${id}
          WHERE r.message_id IN ${sql(ids)} ORDER BY r.message_id,a.created_at,a.id LIMIT 10001`
            : [];
          if (attachments.length > 10000) fail('CHAT_EXPORT_TOO_LARGE', 413);
          check();
          const byMessage = new Map<
            string,
            ExportDocument['messages'][number]['attachments']
          >();
          for (const a of attachments) {
            const list = byMessage.get(a.messageId) ?? [];
            list.push({
              name: a.name,
              mediaType: a.mediaType,
              fileKind: a.fileKind,
              byteSize: Number(a.byteSize),
              status: a.status,
              expiresAt: a.expiresAt,
            });
            byMessage.set(a.messageId, list);
          }
          return {
            format: 'modelnaru.conversation',
            version: 1,
            exportedAt: new Date().toISOString(),
            conversation: {
              title: c.title,
              createdAt: c.createdAt,
              updatedAt: c.updatedAt,
              ...(includeSystemPrompt ? { systemPrompt: c.systemPrompt } : {}),
            },
            messages: rows.map((m) => ({
              role: m.role,
              status: m.status,
              content: m.content,
              createdAt: m.createdAt,
              completedAt: m.completedAt,
              citations: m.citations ?? emptyCitations(),
              model:
                m.provider || m.model
                  ? { provider: m.provider, id: m.model }
                  : null,
              usage: {
                inputTokens: m.inputTokens,
                outputTokens: m.outputTokens,
              },
              attachments: byMessage.get(m.id) ?? [],
            })),
          };
        });
    } catch (error) {
      if (
        error &&
        typeof error === 'object' &&
        'code' in error &&
        error.code === '57014'
      )
        fail('CHAT_EXPORT_BUSY', 503);
      throw error;
    }
  }
}
@Controller('conversations')
@UseGuards(AuthenticatedSessionGuard)
export class ChatExportController {
  constructor(private readonly repository: ChatExportRepository) {}
  @Get(':id/export')
  async download(
    @Param('id') id: string,
    @Query() query: Record<string, unknown>,
    @Req() request: AuthenticatedRequest,
    @Res() response: ServerResponse,
  ) {
    response.setHeader('Cache-Control', 'no-store');
    response.setHeader('X-Content-Type-Options', 'nosniff');
    const principal = request.authenticatedSession!.principal;
    if (principal.type === 'admin') fail('CHAT_NOT_FOUND', 404);
    if (!/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/iu.test(id))
      fail('CHAT_INPUT_INVALID');
    const options = parseExport(query),
      controller = new AbortController();
    const close = () => {
      if (!response.writableEnded) controller.abort();
    };
    response.once('close', close);
    try {
      const doc = await this.repository.read(
        principal,
        id,
        options.includeSystemPrompt,
        controller.signal,
      );
      controller.signal.throwIfAborted();
      const body = serializeExport(doc, options.format),
        filename = exportFilename(doc.conversation.title, options.format);
      const encoded = encodeURIComponent(filename).replace(
        /[!'()*]/g,
        (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`,
      );
      response.setHeader(
        'Content-Type',
        `${options.format === 'json' ? 'application/json' : 'text/markdown'}; charset=utf-8`,
      );
      response.setHeader(
        'Content-Disposition',
        `attachment; filename="modelnaru-conversation.${options.format === 'json' ? 'json' : 'md'}"; filename*=UTF-8''${encoded}`,
      );
      response.end(body);
    } finally {
      response.off('close', close);
    }
  }
}
