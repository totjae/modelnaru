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
import { describe, expect, it, vi } from 'vitest';

import {
  AccessDailyLimitError,
  AccessRepository,
} from '../src/access.repository.js';
import { ChatJobsRepository } from '../src/chat-jobs.repository.js';
import { ChatMessagesRepository } from '../src/chat-messages.repository.js';
import { ChatsRepository } from '../src/chats.repository.js';
import type { DatabaseService } from '../src/database.service.js';

const databaseUrl = process.env.MODELNARU_TEST_DATABASE_URL;
const runWithDatabase = databaseUrl ? it : it.skip;

describe('R4 comparison atomic state', () => {
  runWithDatabase(
    'reserves two calls atomically, excludes interleaving and preserves choice and recovery history',
    async () => {
      const url = new URL(databaseUrl!);
      if (
        !['127.0.0.1', 'localhost', '::1'].includes(url.hostname) ||
        !url.pathname.endsWith('_test')
      ) {
        throw new Error(
          'MODELNARU_TEST_DATABASE_URL must target a local *_test database',
        );
      }
      const folder = await mkdtemp(join(tmpdir(), 'modelnaru-r4-compare-'));
      const schema = `n06_${randomUUID().replaceAll('-', '')}`;
      const file = join(folder, 'database-url');
      await writeFile(file, databaseUrl!, { mode: 0o600 });
      const config = { paths: { databaseUrlFile: file } } as LoadedConfig;
      let bootstrap: DatabaseClient | undefined;
      let sql: DatabaseClient | undefined;
      try {
        bootstrap = await createDatabaseClient(config);
        await bootstrap.unsafe(`CREATE SCHEMA "${schema}"`);
        url.searchParams.set('options', `-csearch_path=${schema},public`);
        await writeFile(file, url.toString(), { mode: 0o600 });
        sql = await createDatabaseClient(config);
        const migrations = await loadMigrationPlan(
          resolve(process.cwd(), '../../packages/database/migrations'),
        );
        for (const migration of migrations)
          await sql.begin(async (tx) => {
            await tx.unsafe(migration.sql);
          });
        const userId = randomUUID();
        const sessionId = randomUUID();
        const conversationId = randomUUID();
        const branchId = randomUUID();
        const connectionId = randomUUID();
        const modelId = randomUUID();
        await sql`INSERT INTO users (id, username, username_normalized, password_hash)
        VALUES (${userId}, 'n06fixture', 'n06fixture', '$argon2id$fixture')`;
        await sql`INSERT INTO sessions (id, principal_type, user_id, account_key, token_hash,
        csrf_token_hash, credential_fingerprint, idle_expires_at, absolute_expires_at)
        VALUES (${sessionId}, 'user', ${userId}, ${`user:${userId}`},
          decode(repeat('aa', 32), 'hex'), decode(repeat('bb', 32), 'hex'),
          decode(repeat('cc', 32), 'hex'), now() + interval '1 hour', now() + interval '1 day')`;
        await sql`INSERT INTO provider_connections (id, template_id, name, base_url,
        credential_ciphertext, credential_nonce, credential_auth_tag)
        VALUES (${connectionId}, 'openai', 'N06 fixture', 'https://api.example.test',
          decode('aa', 'hex'), decode(repeat('00', 12), 'hex'), decode(repeat('00', 16), 'hex'))`;
        await sql`INSERT INTO provider_models (id, provider_connection_id, model_id, is_enabled)
        VALUES (${modelId}, ${connectionId}, 'fixture', true)`;
        await sql`INSERT INTO user_model_permissions (user_id, provider_model_id) VALUES (${userId}, ${modelId})`;
        await sql.begin(async (tx) => {
          await tx`INSERT INTO conversations (id, user_id, active_branch_id, request_trace_limit) VALUES (${conversationId}, ${userId}, ${branchId}, 0)`;
          await tx`INSERT INTO conversation_branches (id, conversation_id) VALUES (${branchId}, ${conversationId})`;
        });
        const database = { getClient: () => sql! } as DatabaseService;
        const repository = new ChatJobsRepository(
          database,
          new ChatMessagesRepository(database),
          new AccessRepository(database),
        );
        const key = randomUUID();
        const input = {
          principal: {
            type: 'user' as const,
            id: userId,
            username: 'n06fixture',
            displayName: null,
          },
          conversationId,
          kind: 'turn' as const,
          idempotencyKey: key,
          fingerprint: Buffer.alloc(32, 7),
          settingsRevision: '1',
          maximumGeneratedTextBytes: 2_097_152,
          startedSessionId: sessionId,
          attachmentIds: [],
          content: 'hello',
          providerModelId: modelId,
          modelId: 'fixture',
          templateId: 'openai',
          parameters: {},
        };
        const otherModelId = randomUUID();
        await sql`INSERT INTO provider_models(id,provider_connection_id,model_id,is_enabled) VALUES(${otherModelId},${connectionId},'second',true)`;
        await sql`INSERT INTO user_model_permissions(user_id,provider_model_id) VALUES(${userId},${otherModelId})`;
        const compare = {
          ...input,
          comparison: {
            providerModelId: otherModelId,
            modelId: 'second',
            templateId: 'openai',
            parameters: {},
          },
        };
        await sql`UPDATE users SET daily_request_limit=1 WHERE id=${userId}`;
        await expect(
          repository.start(
            compare,
            () => true,
            () => 1024,
          ),
        ).rejects.toBeInstanceOf(AccessDailyLimitError);
        expect(
          (
            await sql`SELECT count(*)::int AS n FROM messages WHERE conversation_id=${conversationId}`
          )[0]?.n,
        ).toBe(0);
        expect(
          (
            await sql`SELECT count(*)::int AS n FROM chat_jobs WHERE conversation_id=${conversationId}`
          )[0]?.n,
        ).toBe(0);
        await sql`UPDATE users SET daily_request_limit=2 WHERE id=${userId}`;
        const started = await repository.start(
          compare,
          () => true,
          () => 1024,
        );
        expect(started.job.status).toBe('pending');
        expect(started.secondJob?.status).toBe('queued');
        expect(started.secondTurn?.context).toEqual(started.turn?.context);
        expect(started.secondTurn?.userMessageId).toBe(
          started.turn?.userMessageId,
        );
        expect(
          (
            await repository.start(
              compare,
              () => {
                throw new Error('duplicate slot');
              },
              () => 1024,
            )
          ).job.id,
        ).toBe(started.job.id);
        const counter =
          await sql`SELECT request_count FROM daily_usage_counters WHERE subject_id=${userId}`;
        expect(counter[0]?.request_count).toBe(2);
        await repository.markSent(started.job.id);
        await repository.terminal(started.job.id, {
          status: 'completed',
          content: 'first answer',
          errorCode: null,
          inputTokens: 10,
          outputTokens: 20,
        });
        await expect(
          repository.start(
            { ...input, idempotencyKey: randomUUID() },
            () => true,
          ),
        ).rejects.toMatchObject({ code: 'CHAT_CONVERSATION_BUSY' });
        await expect(
          new ChatMessagesRepository(database).beginTurn(
            input.principal,
            input,
          ),
        ).rejects.toMatchObject({ status: 409 });
        const view = await repository.comparison(
          input.principal,
          conversationId,
        );
        expect(view?.legs.map((l) => l.status)).toEqual([
          'completed',
          'queued',
        ]);
        await expect(
          repository.chooseComparison(
            input.principal,
            conversationId,
            view!.id,
            view!.legs[0]!.messageId,
            '1',
          ),
        ).rejects.toMatchObject({ status: 409 });
        await repository.requestComparisonCancel(
          input.principal,
          conversationId,
          view!.id,
        );
        expect(await repository.activateComparisonSecond(view!.id)).toBeNull();
        await repository.terminal(started.secondJob!.id, {
          status: 'cancelled',
          content: '',
          errorCode: 'CHAT_CANCELLED',
          inputTokens: null,
          outputTokens: null,
        });
        expect(
          (
            await sql`SELECT request_count FROM daily_usage_counters WHERE subject_id=${userId}`
          )[0]?.request_count,
        ).toBe(1);
        await expect(
          repository.start(
            { ...input, idempotencyKey: randomUUID() },
            () => true,
          ),
        ).rejects.toMatchObject({
          status: 409,
          response: { error: { code: 'CHAT_COMPARISON_SELECTION_REQUIRED' } },
        });
        await expect(
          new ChatMessagesRepository(database).beginTurn(
            input.principal,
            input,
          ),
        ).rejects.toMatchObject({
          status: 409,
          response: { error: { code: 'CHAT_COMPARISON_SELECTION_REQUIRED' } },
        });
        const selected = await repository.chooseComparison(
          input.principal,
          conversationId,
          view!.id,
          view!.legs[0]!.messageId,
          '1',
        );
        expect(selected?.chosenMessageId).toBe(view?.legs[0]?.messageId);
        expect(selected?.settingsRevision).toBe('2');
        const detail = await new ChatsRepository(database).detail(
          input.principal,
          conversationId,
          { limit: 50 },
        );
        expect(detail.messages.map((m) => m.content)).toEqual([
          'hello',
          'first answer',
        ]);
        await expect(
          repository.chooseComparison(
            input.principal,
            conversationId,
            view!.id,
            view!.legs[0]!.messageId,
            '1',
          ),
        ).rejects.toMatchObject({ status: 409 });
        await expect(
          repository.comparison(
            { ...input.principal, id: randomUUID() },
            conversationId,
            view!.id,
          ),
        ).rejects.toMatchObject({ status: 404 });
        const legacy = await new ChatMessagesRepository(
          database,
        ).beginRegeneration(input.principal, {
          ...input,
          assistantMessageId: view!.legs[0]!.messageId,
          settingsRevision: '2',
        });
        await expect(
          repository.chooseComparison(
            input.principal,
            conversationId,
            view!.id,
            view!.legs[0]!.messageId,
            '2',
          ),
        ).rejects.toMatchObject({
          status: 409,
          response: { error: { code: 'CHAT_CONVERSATION_BUSY' } },
        });
        await new ChatMessagesRepository(database).finishIncomplete(
          legacy.assistantMessageId,
          {
            status: 'cancelled',
            content: '',
            errorCode: 'CHAT_CANCELLED',
            inputTokens: null,
            outputTokens: null,
          },
        );
        await sql`UPDATE chat_jobs SET finished_at=now()-interval '8 days' WHERE comparison_id=${view!.id}`;
        expect(await repository.purgeExpired()).toBe(2);
        expect(
          (
            await repository.comparison(
              input.principal,
              conversationId,
              view!.id,
            )
          )?.legs[0]?.content,
        ).toBe('first answer');
        await sql`UPDATE users SET daily_request_limit=NULL WHERE id=${userId}`;
        const next = await repository.start(
          { ...compare, idempotencyKey: randomUUID(), settingsRevision: '2' },
          () => true,
          () => 1024,
        );
        expect(next.secondJob?.status).toBe('queued');
        expect(await repository.recover()).toBe(2);
        const recovered = await repository.comparison(
          input.principal,
          conversationId,
          next.job.comparisonId!,
        );
        expect(recovered?.legs.map((l) => l.status)).toEqual([
          'failed',
          'failed',
        ]);
        expect(
          (
            await sql`SELECT request_count FROM daily_usage_counters WHERE subject_id=${userId}`
          )[0]?.request_count,
        ).toBe(1);
        // Guest session and shared global quota must both reserve atomically.
        const guestId = randomUUID(),
          guestSession = randomUUID(),
          guestChat = randomUUID(),
          guestBranch = randomUUID();
        const guest = {
          type: 'guest' as const,
          id: guestId,
          displayName: null,
        };
        await sql`INSERT INTO guest_principals(id,credential_fingerprint,idle_expires_at,absolute_expires_at) VALUES(${guestId},decode(repeat('dd',32),'hex'),now()+interval '1 hour',now()+interval '1 day')`;
        await sql`UPDATE guest_settings SET is_enabled=true,access_code_hash='$argon2id$fixture',session_daily_request_limit=2,global_daily_request_limit=1 WHERE singleton`;
        await sql`INSERT INTO guest_model_permissions(provider_model_id) VALUES(${modelId}),(${otherModelId})`;
        await sql`INSERT INTO sessions(id,principal_type,guest_id,account_key,token_hash,csrf_token_hash,credential_fingerprint,idle_expires_at,absolute_expires_at) VALUES(${guestSession},'guest',${guestId},${`guest:${guestId}`},decode(repeat('dd',32),'hex'),decode(repeat('ee',32),'hex'),decode(repeat('dd',32),'hex'),now()+interval '1 hour',now()+interval '1 day')`;
        await sql.begin(async (tx) => {
          await tx`INSERT INTO conversations(id,guest_id,active_branch_id) VALUES(${guestChat},${guestId},${guestBranch})`;
          await tx`INSERT INTO conversation_branches(id,conversation_id) VALUES(${guestBranch},${guestChat})`;
        });
        const guestInput = {
          ...compare,
          principal: guest,
          conversationId: guestChat,
          startedSessionId: guestSession,
          idempotencyKey: randomUUID(),
        };
        await expect(
          repository.start(
            guestInput,
            () => true,
            () => 1024,
          ),
        ).rejects.toBeInstanceOf(AccessDailyLimitError);
        expect(
          (
            await sql`SELECT count(*)::int AS n FROM messages WHERE conversation_id=${guestChat}`
          )[0]?.n,
        ).toBe(0);
        await sql`UPDATE guest_settings SET global_daily_request_limit=2 WHERE singleton`;
        const guestPair = await repository.start(
          guestInput,
          () => true,
          () => 1024,
        );
        expect(
          (await repository.comparison(guest, guestChat))?.legs,
        ).toHaveLength(2);
        await expect(
          repository.comparison(input.principal, guestChat),
        ).rejects.toMatchObject({ status: 404 });
        expect(
          (
            await sql`SELECT request_count FROM daily_usage_counters WHERE counter_key='guest-global'`
          )[0]?.request_count,
        ).toBe(2);
        await repository.recover();
        expect(
          (
            await sql`SELECT request_count FROM daily_usage_counters WHERE counter_key='guest-global'`
          )[0]?.request_count,
        ).toBe(0);
        expect(
          (
            await sql`SELECT state FROM chat_quota_reservations WHERE job_id=${guestPair.secondJob!.id}`
          )[0]?.state,
        ).toBe('released');
      } finally {
        vi.unstubAllGlobals();
        if (sql) await sql.end({ timeout: 5 });
        if (bootstrap) {
          await bootstrap.unsafe(`DROP SCHEMA IF EXISTS "${schema}" CASCADE`);
          await bootstrap.end({ timeout: 5 });
        }
        await rm(folder, { recursive: true, force: true });
      }
    },
    120_000,
  );
});
