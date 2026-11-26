import type { Citations } from './chat-citations.js';
import { createHash } from 'node:crypto';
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

const uuid = /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/iu;
export function searchError(code: string, status = 400): never {
  throw new HttpException({ error: { code, message: code } }, status);
}
export function parseSearch(query: Record<string, unknown>) {
  if (
    Object.keys(query).some((k) => !['query', 'limit', 'cursor'].includes(k)) ||
    typeof query.query !== 'string' ||
    (query.limit !== undefined &&
      (typeof query.limit !== 'string' || !/^\d+$/.test(query.limit)))
  )
    searchError('CHAT_INPUT_INVALID');
  const text = query.query.trim().normalize('NFC'),
    limit = query.limit === undefined ? 20 : Number(query.limit);
  if (
    !text ||
    text.includes('\0') ||
    text.length > 200 ||
    !Number.isInteger(limit) ||
    limit < 1 ||
    limit > 50 ||
    (query.cursor !== undefined && typeof query.cursor !== 'string')
  )
    searchError('CHAT_INPUT_INVALID');
  return {
    query: text,
    limit,
    ...(query.cursor === undefined ? {} : { cursor: query.cursor }),
  };
}
export function searchFingerprint(owner: string, query: string) {
  return createHash('sha256')
    .update(JSON.stringify([owner, query]))
    .digest('hex');
}
export function encodeSearchCursor(
  fingerprint: string,
  time: string,
  id: string,
) {
  return Buffer.from(
    JSON.stringify({ version: 1, fingerprint, time, id }),
  ).toString('base64url');
}
export function decodeSearchCursor(
  cursor: string,
  fingerprint: string,
): { time: string; id: string } {
  try {
    if (cursor.length > 1024 || !/^[\w-]+$/.test(cursor)) throw new Error();
    const value = JSON.parse(
      Buffer.from(cursor, 'base64url').toString('utf8'),
    ) as Record<string, unknown>;
    if (
      !value ||
      value.version !== 1 ||
      value.fingerprint !== fingerprint ||
      typeof value.id !== 'string' ||
      !uuid.test(value.id) ||
      typeof value.time !== 'string' ||
      !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{6}Z$/.test(value.time) ||
      !Number.isFinite(Date.parse(value.time)) ||
      value.time.startsWith('0000') ||
      new Date(value.time).toISOString().slice(0, 23) !==
        value.time.slice(0, 23)
    )
      throw new Error();
    return { id: value.id, time: value.time };
  } catch {
    return searchError('CHAT_INPUT_INVALID');
  }
}
interface SearchRow {
  conversationId: string;
  title: string;
  messageId: string;
  branchId: string;
  role: string;
  status: string;
  modelIdSnapshot: string | null;
  createdAt: Date;
  snippet: string;
  cursorTime: string;
}
interface ContextRow {
  citations: Citations;
  id: string;
  role: string;
  status: string;
  modelIdSnapshot: string | null;
  createdAt: Date;
  content: string;
  truncated: boolean;
  sequenceNumber: number;
}

@Injectable()
export class ChatSearchRepository {
  constructor(private readonly database: DatabaseService) {}
  async search(
    principal: ChatPrincipal,
    input: ReturnType<typeof parseSearch>,
  ) {
    const fingerprint = searchFingerprint(
      `${principal.type}:${principal.id}`,
      input.query,
    );
    const cursor = input.cursor
      ? decodeSearchCursor(input.cursor, fingerprint)
      : null;
    try {
      return await this.database.getClient().begin(async (sql) => {
        await sql`SELECT set_config('statement_timeout','3000',true)`;
        const rows = await sql<SearchRow[]>`
          WITH RECURSIVE owned AS (
            SELECT id,title,active_branch_id FROM conversations
            WHERE user_id IS NOT DISTINCT FROM ${principal.type === 'user' ? principal.id : null}::uuid
              AND guest_id IS NOT DISTINCT FROM ${principal.type === 'guest' ? principal.id : null}::uuid
          ), path AS (
            SELECT b.id,b.conversation_id,b.parent_branch_id,b.forked_from_message_id,NULL::integer AS before_sequence
            FROM owned c JOIN conversation_branches b ON b.id=c.active_branch_id AND b.conversation_id=c.id
            UNION ALL
            SELECT p.id,p.conversation_id,p.parent_branch_id,p.forked_from_message_id,LEAST(child.before_sequence,fork.sequence_number)
            FROM path child JOIN conversation_branches p ON p.id=child.parent_branch_id AND p.conversation_id=child.conversation_id
            JOIN messages fork ON fork.id=child.forked_from_message_id AND fork.conversation_id=child.conversation_id
          )
          SELECT m.conversation_id AS "conversationId",c.title,m.id AS "messageId",m.branch_id AS "branchId",m.role,m.status,
            m.model_id_snapshot AS "modelIdSnapshot",m.created_at AS "createdAt",
            substring(m.content FROM greatest(1,strpos(lower(m.content),lower(${input.query}))-60) FOR 240) AS snippet,
            to_char(m.created_at AT TIME ZONE 'UTC','YYYY-MM-DD"T"HH24:MI:SS.US"Z"') AS "cursorTime"
          FROM path JOIN messages m ON m.branch_id=path.id AND m.conversation_id=path.conversation_id
          JOIN owned c ON c.id=m.conversation_id
          WHERE (path.before_sequence IS NULL OR m.sequence_number<path.before_sequence)
            AND m.role IN ('user','assistant') AND m.status IN ('completed','failed','cancelled')
            AND strpos(lower(m.content),lower(${input.query}))>0
            AND (${!cursor} OR (m.created_at,m.id)<(${cursor?.time ?? '1970-01-01T00:00:00.000000Z'}::text::timestamptz,${cursor?.id ?? principal.id}::uuid))
          ORDER BY m.created_at DESC,m.id DESC LIMIT ${input.limit + 1}
        `;
        const page = rows.slice(0, input.limit),
          last = page.at(-1);
        return {
          results: page.map((row) => ({
            conversationId: row.conversationId,
            title: row.title,
            messageId: row.messageId,
            branchId: row.branchId,
            role: row.role,
            status: row.status,
            modelIdSnapshot: row.modelIdSnapshot,
            createdAt: row.createdAt,
            snippet: row.snippet,
          })),
          nextCursor:
            rows.length > input.limit && last
              ? encodeSearchCursor(fingerprint, last.cursorTime, last.messageId)
              : null,
        };
      });
    } catch (error) {
      this.mapError(error);
    }
  }
  async context(
    principal: ChatPrincipal,
    conversationId: string,
    messageId: string,
  ) {
    try {
      return await this.database.getClient().begin(async (sql) => {
        await sql`SELECT set_config('statement_timeout','3000',true)`;
        const [conversation] = await sql<
          { title: string; active_branch_id: string }[]
        >`
          SELECT title,active_branch_id FROM conversations WHERE id=${conversationId}
            AND user_id IS NOT DISTINCT FROM ${principal.type === 'user' ? principal.id : null}::uuid
            AND guest_id IS NOT DISTINCT FROM ${principal.type === 'guest' ? principal.id : null}::uuid FOR SHARE
        `;
        if (!conversation) searchError('CHAT_NOT_FOUND', 404);
        const rows = await sql<ContextRow[]>`
          WITH RECURSIVE path AS (
            SELECT id,parent_branch_id,forked_from_message_id,NULL::integer AS before_sequence
            FROM conversation_branches WHERE id=${conversation.active_branch_id} AND conversation_id=${conversationId}
            UNION ALL
            SELECT p.id,p.parent_branch_id,p.forked_from_message_id,LEAST(child.before_sequence,fork.sequence_number)
            FROM path child JOIN conversation_branches p ON p.id=child.parent_branch_id AND p.conversation_id=${conversationId}
            JOIN messages fork ON fork.id=child.forked_from_message_id AND fork.conversation_id=${conversationId}
          ), visible AS (
            SELECT m.* FROM path JOIN messages m ON m.branch_id=path.id AND m.conversation_id=${conversationId}
            WHERE (path.before_sequence IS NULL OR m.sequence_number<path.before_sequence) AND m.role IN ('user','assistant')
          ), target AS (SELECT sequence_number FROM messages WHERE id=${messageId} AND conversation_id=${conversationId})
          SELECT m.id,m.role,m.status,m.citations,m.model_id_snapshot AS "modelIdSnapshot",m.created_at AS "createdAt",m.sequence_number AS "sequenceNumber",
            CASE WHEN m.id=${messageId} THEN m.content ELSE substring(m.content FOR 2000) END AS content,
            m.id<>${messageId} AND char_length(m.content)>2000 AS truncated
          FROM visible m CROSS JOIN target ORDER BY abs(m.sequence_number-target.sequence_number),m.sequence_number LIMIT 21
        `;
        if (!rows.some((row) => row.id === messageId))
          searchError('CHAT_NOT_FOUND', 404);
        const result = {
          conversationId,
          title: conversation.title,
          targetMessageId: messageId,
          messages: [...rows].sort(
            (a, b) => a.sequenceNumber - b.sequenceNumber,
          ),
        };
        if (
          Buffer.byteLength(JSON.stringify(result), 'utf8') >
          16 * 1024 * 1024
        )
          searchError('CHAT_SEARCH_CONTEXT_TOO_LARGE', 413);
        return result;
      });
    } catch (error) {
      this.mapError(error);
    }
  }
  private mapError(error: unknown): never {
    if (
      error &&
      typeof error === 'object' &&
      'code' in error &&
      error.code === '57014'
    )
      searchError('CHAT_SEARCH_BUSY', 503);
    throw error;
  }
}

@Controller('chat-search')
@UseGuards(AuthenticatedSessionGuard)
export class ChatSearchController {
  constructor(private readonly repository: ChatSearchRepository) {}
  private principal(request: AuthenticatedRequest) {
    const principal = request.authenticatedSession!.principal;
    if (principal.type === 'admin') searchError('CHAT_NOT_FOUND', 404);
    return principal;
  }
  @Get()
  search(
    @Query() query: Record<string, unknown>,
    @Req() request: AuthenticatedRequest,
    @Res({ passthrough: true })
    response: { setHeader(name: string, value: string): void },
  ) {
    response.setHeader('Cache-Control', 'no-store');
    return this.repository.search(this.principal(request), parseSearch(query));
  }
  @Get('conversations/:id/messages/:messageId/context')
  context(
    @Param('id') id: string,
    @Param('messageId') messageId: string,
    @Req() request: AuthenticatedRequest,
    @Res({ passthrough: true })
    response: { setHeader(name: string, value: string): void },
  ) {
    response.setHeader('Cache-Control', 'no-store');
    if (!uuid.test(id) || !uuid.test(messageId))
      searchError('CHAT_INPUT_INVALID');
    return this.repository.context(this.principal(request), id, messageId);
  }
}
