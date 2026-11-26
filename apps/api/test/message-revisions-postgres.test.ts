import { randomUUID } from 'node:crypto';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import type { LoadedConfig } from '@modelnaru/config';
import {
  createDatabaseClient,
  loadMigrationPlan,
  type DatabaseClient,
} from '@modelnaru/database';
import { describe, expect, it } from 'vitest';
import type { DatabaseService } from '../src/database.service.js';
import { AccessRepository } from '../src/access.repository.js';
import {
  ChatsRepository,
  ConversationBusyError,
  ConversationNotFoundError,
  ConversationSettingsConflictError,
} from '../src/chats.repository.js';
import { ChatJobsRepository } from '../src/chat-jobs.repository.js';
import {
  ChatMessagesRepository,
  ChatMessageEditError,
} from '../src/chat-messages.repository.js';
const databaseUrl = process.env.MODELNARU_TEST_DATABASE_URL;
describe('R4 message revisions', () => {
  (databaseUrl ? it : it.skip)(
    'preserves nested branch histories and shared attachments through edits and deletion',
    async () => {
      const url = new URL(databaseUrl!);
      if (
        !['127.0.0.1', 'localhost', '::1'].includes(url.hostname) ||
        !url.pathname.endsWith('_test')
      )
        throw new Error('Use loopback *_test database');
      const folder = await mkdtemp(join(tmpdir(), 'modelnaru-r4-message-'));
      const file = join(folder, 'database-url'),
        schema = `r4m_${randomUUID().replaceAll('-', '')}`;
      let bootstrap: DatabaseClient | undefined,
        sql: DatabaseClient | undefined;
      try {
        await writeFile(file, databaseUrl!, { mode: 0o600 });
        bootstrap = await createDatabaseClient({
          paths: { databaseUrlFile: file },
        } as LoadedConfig);
        await bootstrap.unsafe(`CREATE SCHEMA "${schema}"`);
        url.searchParams.set('options', `-csearch_path=${schema},public`);
        await writeFile(file, url.toString(), { mode: 0o600 });
        sql = await createDatabaseClient({
          paths: { databaseUrlFile: file },
        } as LoadedConfig);
        for (const migration of await loadMigrationPlan(
          resolve(process.cwd(), '../../packages/database/migrations'),
        ))
          await sql.begin(async (tx) => {
            await tx.unsafe(migration.sql);
          });
        const db = { getClient: () => sql! } as DatabaseService,
          access = new AccessRepository(db),
          chats = new ChatsRepository(db),
          messages = new ChatMessagesRepository(db),
          jobs = new ChatJobsRepository(db, messages, access);
        const user = randomUUID(),
          session = randomUUID(),
          connection = randomUUID(),
          model = randomUUID();
        await sql`INSERT INTO users(id,username,username_normalized,password_hash) VALUES(${user},'revision','revision','$argon2id$fixture')`;
        await sql`INSERT INTO sessions(id,principal_type,user_id,account_key,token_hash,csrf_token_hash,credential_fingerprint,idle_expires_at,absolute_expires_at) VALUES(${session},'user',${user},${`user:${user}`},decode(repeat('aa',32),'hex'),decode(repeat('bb',32),'hex'),decode(repeat('cc',32),'hex'),now()+interval '1 hour',now()+interval '1 day')`;
        await sql`INSERT INTO provider_connections(id,template_id,name,base_url,credential_ciphertext,credential_nonce,credential_auth_tag) VALUES(${connection},'openai','fixture','https://fixture.example',decode('aa','hex'),decode(repeat('bb',12),'hex'),decode(repeat('cc',16),'hex'))`;
        await sql`INSERT INTO provider_models(id,provider_connection_id,model_id,is_enabled) VALUES(${model},${connection},'fixture',true)`;
        await sql`INSERT INTO user_model_permissions(user_id,provider_model_id) VALUES(${user},${model})`;
        const principal = {
          type: 'user' as const,
          id: user,
          username: 'revision',
          displayName: null,
        };
        const chat = await chats.create(principal, {
          title: 'History',
          systemPrompt: 'preserved',
          contextTokenLimit: 100000,
          historyMessageLimit: 0,
          requestTraceLimit: 0,
          responseTimeoutSeconds: 120,
          defaultProviderModelId: model,
          generationParameters: {},
          webSearchEnabled: false,
        });
        const attachment = randomUUID(),
          storageKey = `aa/${attachment}`;
        await sql`INSERT INTO attachments(id,conversation_id,original_name,media_type,file_kind,byte_size,storage_key,extracted_text,text_encoding,status,include_in_future_messages,expires_at) VALUES(${attachment},${chat.id},'memo.txt','text/plain','text',10,${storageKey},'shared text','utf-8','ready',true,now()+interval '1 day')`;
        const input = {
          principal,
          conversationId: chat.id,
          kind: 'turn' as const,
          idempotencyKey: randomUUID(),
          fingerprint: Buffer.alloc(32, 1),
          settingsRevision: chat.settingsRevision,
          maximumGeneratedTextBytes: 2097152,
          startedSessionId: session,
          attachmentIds: [attachment],
          content: 'original first',
          providerModelId: model,
          modelId: 'fixture',
          templateId: 'openai',
          parameters: {},
        };
        const done = async (
          jobId: string,
          branchId?: string,
          previousActiveBranchId?: string,
        ) => {
          await jobs.terminal(jobId, {
            status: 'completed',
            content: 'answer',
            errorCode: null,
            inputTokens: 5,
            outputTokens: 6,
            ...(branchId && previousActiveBranchId
              ? { activateBranch: { branchId, previousActiveBranchId } }
              : {}),
          });
        };
        const first = await jobs.start(input, () => true);
        await done(first.job.id);
        const fresh = () => chats.detail(principal, chat.id, { limit: 50 });
        const second = await jobs.start(
          {
            ...input,
            attachmentIds: [],
            content: 'later question',
            idempotencyKey: randomUUID(),
            fingerprint: Buffer.alloc(32, 2),
            settingsRevision: (await fresh()).settingsRevision,
          },
          () => true,
        );
        await done(second.job.id);
        const regen = await jobs.start(
          {
            ...input,
            kind: 'regenerate',
            attachmentIds: [],
            regenerateAssistantMessageId: second.job.assistantMessageId,
            idempotencyKey: randomUUID(),
            fingerprint: Buffer.alloc(32, 3),
            settingsRevision: (await fresh()).settingsRevision,
          },
          () => true,
        );
        await done(
          regen.job.id,
          regen.turn!.branchId,
          regen.turn!.previousActiveBranchId,
        );
        const originalMessages = await sql`SELECT * FROM messages ORDER BY id`;
        const originalAttachment = (
          await sql`SELECT * FROM attachments WHERE id=${attachment}`
        )[0];
        const originalUsage = await sql`SELECT * FROM usage_events ORDER BY id`;
        const originalBranch = (await fresh()).activeBranchId;
        const editInput = {
          ...input,
          attachmentIds: [],
          editUserMessageId: first.job.userMessageId!,
          content: 'edited first',
          idempotencyKey: randomUUID(),
          fingerprint: Buffer.alloc(32, 4),
          settingsRevision: (await fresh()).settingsRevision,
        };
        const edited = await jobs.start(editInput, () => true);
        expect(edited.turn!.context).toHaveLength(1);
        expect(edited.turn!.context[0]?.content).toContain('edited first');
        expect(edited.turn!.context[0]?.content).toContain('shared text');
        expect(edited.turn!.context[0]?.content).not.toContain(
          'later question',
        );
        expect((await fresh()).messages.map((m) => m.id)).toEqual([
          edited.job.userMessageId,
          edited.job.assistantMessageId,
        ]);
        expect((await fresh()).messages[0]?.attachments[0]?.id).toBe(
          attachment,
        );
        const reused = await jobs.start(editInput, () => true);
        expect(reused.job.id).toBe(edited.job.id);
        expect(reused.turn).toBeUndefined();
        const busyRevision = (await fresh()).settingsRevision;
        await expect(
          chats.deleteMessage(
            principal,
            chat.id,
            edited.job.userMessageId!,
            busyRevision,
          ),
        ).rejects.toBeInstanceOf(ConversationBusyError);
        await done(edited.job.id);
        expect(
          await sql`SELECT * FROM messages WHERE id=ANY(${originalMessages.map((m) => String(m.id))}::uuid[]) ORDER BY id`,
        ).toEqual(originalMessages);
        expect(
          await sql`SELECT * FROM usage_events WHERE id=ANY(${originalUsage.map((m) => String(m.id))}::uuid[]) ORDER BY id`,
        ).toEqual(originalUsage);
        const attachmentAfter = (
          await sql`SELECT * FROM attachments WHERE id=${attachment}`
        )[0]!;
        expect(attachmentAfter).toEqual(originalAttachment);
        expect(
          await sql`SELECT * FROM message_attachment_links WHERE message_id=${edited.job.userMessageId}`,
        ).toHaveLength(1);
        await expect(
          chats.activateBranch(
            principal,
            chat.id,
            originalBranch,
            (await fresh()).settingsRevision,
          ),
        ).rejects.toBeInstanceOf(ConversationNotFoundError);
        const revision = (await fresh()).settingsRevision;
        const branchCount = (
          await sql`SELECT count(*) FROM conversation_branches`
        )[0]?.count;
        await expect(
          jobs.start(
            {
              ...editInput,
              idempotencyKey: randomUUID(),
              editUserMessageId: edited.job.userMessageId!,
              settingsRevision: revision,
            },
            () => true,
          ),
        ).rejects.toBeInstanceOf(ChatMessageEditError);
        expect(
          (await sql`SELECT count(*) FROM conversation_branches`)[0]?.count,
        ).toBe(branchCount);
        const again = await jobs.start(
          {
            ...input,
            kind: 'regenerate',
            attachmentIds: [],
            regenerateAssistantMessageId: edited.job.assistantMessageId,
            idempotencyKey: randomUUID(),
            fingerprint: Buffer.alloc(32, 5),
            settingsRevision: revision,
          },
          () => true,
        );
        expect(again.turn!.context).toHaveLength(1);
        expect(again.turn!.context[0]?.content).toContain('shared text');
        await done(
          again.job.id,
          again.turn!.branchId,
          again.turn!.previousActiveBranchId,
        );
        const beforeDelete = await fresh();
        await expect(
          chats.deleteMessage(
            { ...principal, id: randomUUID() },
            chat.id,
            edited.job.userMessageId!,
            beforeDelete.settingsRevision,
          ),
        ).rejects.toBeInstanceOf(ConversationNotFoundError);
        await chats.deleteMessage(
          principal,
          chat.id,
          edited.job.userMessageId!,
          beforeDelete.settingsRevision,
        );
        const removed = await fresh();
        expect(removed.messages).toEqual([]);
        expect(removed.systemPrompt).toBe('preserved');
        await expect(
          chats.deleteMessage(
            principal,
            chat.id,
            edited.job.userMessageId!,
            beforeDelete.settingsRevision,
          ),
        ).rejects.toBeInstanceOf(ConversationSettingsConflictError);
        expect(
          (
            await sql`SELECT storage_key FROM attachments WHERE id=${attachment}`
          )[0]?.storage_key,
        ).toBe(storageKey);
        expect(await sql`SELECT * FROM attachment_cleanup_queue`).toHaveLength(
          0,
        );
        const followup = await jobs.start(
          {
            ...input,
            attachmentIds: [],
            content: 'fresh after delete',
            idempotencyKey: randomUUID(),
            fingerprint: Buffer.alloc(32, 6),
            settingsRevision: removed.settingsRevision,
          },
          () => true,
        );
        expect(followup.turn!.context.map((m) => m.content)).toEqual([
          'fresh after delete',
        ]);
        await done(followup.job.id);
      } finally {
        await sql?.end({ timeout: 5 });
        if (bootstrap) {
          await bootstrap.unsafe(`DROP SCHEMA IF EXISTS "${schema}" CASCADE`);
          await bootstrap.end({ timeout: 5 });
        }
        await rm(folder, { recursive: true, force: true });
      }
    },
    90000,
  );
});
