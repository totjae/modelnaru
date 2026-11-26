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
import { ProvidersRepository } from '../src/providers.repository.js';
import { AccessRepository } from '../src/access.repository.js';
import {
  ChatsRepository,
  ConversationBusyError,
  ConversationNotFoundError,
  ConversationSettingsConflictError,
  type ConversationRecord,
} from '../src/chats.repository.js';
import { ChatTemplatesRepository } from '../src/chat-templates.js';
import { ChatJobsRepository } from '../src/chat-jobs.repository.js';
import { ChatMessagesRepository } from '../src/chat-messages.repository.js';

const databaseUrl = process.env.MODELNARU_TEST_DATABASE_URL;
describe('R4 conversation image reservation', () => {
  (databaseUrl ? it : it.skip)(
    'preserves existing rows and applies one reservation across models, templates, guests and jobs',
    async () => {
      const url = new URL(databaseUrl!);
      if (
        !['127.0.0.1', 'localhost', '::1'].includes(url.hostname) ||
        !url.pathname.endsWith('_test')
      )
        throw new Error('Use loopback *_test database');
      const folder = await mkdtemp(join(tmpdir(), 'modelnaru-r4-image-'));
      const file = join(folder, 'database-url'),
        schema = `r4i_${randomUUID().replaceAll('-', '')}`;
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
        const migrations = await loadMigrationPlan(
          resolve(process.cwd(), '../../packages/database/migrations'),
        );
        const imageMigration = migrations.find((m) =>
          m.sql.includes('ADD COLUMN image_token_estimate_snapshot'),
        )!;
        for (const migration of migrations) {
          if (migration === imageMigration) break;
          await sql.begin(async (tx) => {
            await tx.unsafe(migration.sql);
          });
        }
        const db = { getClient: () => sql! } as DatabaseService;
        const providers = new ProvidersRepository(db),
          access = new AccessRepository(db),
          chats = new ChatsRepository(db);
        const audit = { actorId: 'admin:fixture', ipHash: null };
        const connection = await providers.createCustom(
          {
            name: 'Images',
            authMode: 'none',
            credential: null,
            credentialHint: null,
            destination: {
              baseUrl: 'https://fixture.example/v1',
              destinationKind: 'public',
              approvedLocalIp: null,
              approvedLocalPort: null,
            },
          },
          audit,
        );
        const synced = await providers.syncModels(
          connection.id,
          [
            {
              id: 'image-low',
              displayName: null,
              contextWindow: 100000,
              maxOutputTokens: 8192,
              metadata: {},
            },
            {
              id: 'image-high',
              displayName: null,
              contextWindow: 100000,
              maxOutputTokens: 8192,
              metadata: {},
            },
            {
              id: 'image-null',
              displayName: null,
              contextWindow: 100000,
              maxOutputTokens: 8192,
              metadata: {},
            },
          ],
          audit,
        );
        const low = synced.models.find((m) => m.modelId === 'image-low')!,
          high = synced.models.find((m) => m.modelId === 'image-high')!,
          unknown = synced.models.find((m) => m.modelId === 'image-null')!;
        await providers.updateModel(
          low.id,
          {
            isEnabled: true,
            imageTokenEstimate: 2048,
            supportsImageInput: true,
          },
          audit,
        );
        await providers.updateModel(
          high.id,
          {
            isEnabled: true,
            imageTokenEstimate: 16384,
            supportsImageInput: true,
          },
          audit,
        );
        await providers.updateModel(
          unknown.id,
          { isEnabled: true, supportsImageInput: true },
          audit,
        );
        const user = randomUUID(),
          guest = randomUUID(),
          session = randomUUID(),
          oldChat = randomUUID(),
          branch = randomUUID();
        await sql`INSERT INTO users(id,username,username_normalized,password_hash) VALUES(${user},'images','images','$argon2id$fixture')`;
        await sql`INSERT INTO guest_principals(id,credential_fingerprint,idle_expires_at,absolute_expires_at) VALUES (${guest},decode(repeat('dd',32),'hex'),now()+interval '1 hour',now()+interval '1 day')`;
        await sql`UPDATE guest_settings SET is_enabled=true,access_code_hash='$argon2id$fixture' WHERE singleton`;
        await sql`INSERT INTO sessions(id,principal_type,user_id,account_key,token_hash,csrf_token_hash,credential_fingerprint,idle_expires_at,absolute_expires_at) VALUES(${session},'user',${user},${`user:${user}`},decode(repeat('aa',32),'hex'),decode(repeat('bb',32),'hex'),decode(repeat('cc',32),'hex'),now()+interval '1 hour',now()+interval '1 day')`;
        for (const model of synced.models) {
          await sql`INSERT INTO user_model_permissions(user_id,provider_model_id) VALUES(${user},${model.id})`;
          await sql`INSERT INTO guest_model_permissions(provider_model_id) VALUES(${model.id})`;
        }
        await sql.begin(async (tx) => {
          await tx`INSERT INTO conversations(id,user_id,title,system_prompt,active_branch_id,default_provider_model_id,generation_parameters,settings_revision) VALUES(${oldChat},${user},'보존','보존 프롬프트',${branch},${low.id},'{"temperature":0.7}',7)`;
          await tx`INSERT INTO conversation_branches(id,conversation_id) VALUES(${branch},${oldChat})`;
        });
        const before = (
          await sql`SELECT * FROM conversations WHERE id=${oldChat}`
        )[0];
        const modelsBefore =
          await sql`SELECT * FROM provider_models ORDER BY id`;
        await sql.begin(async (tx) => {
          await tx.unsafe(imageMigration.sql);
        });
        const after = (
          await sql`SELECT * FROM conversations WHERE id=${oldChat}`
        )[0]!;
        expect(after.image_token_estimate).toBe(16384);
        const originalFields = { ...after };
        delete originalFields.image_token_estimate;
        expect(originalFields).toEqual(before);
        expect(await sql`SELECT * FROM provider_models ORDER BY id`).toEqual(
          modelsBefore,
        );
        for (const migration of migrations.slice(
          migrations.indexOf(imageMigration) + 1,
        ))
          await sql.begin(async (tx) => {
            await tx.unsafe(migration.sql);
          });
        const principal = {
          type: 'user' as const,
          id: user,
          username: 'images',
          displayName: null,
        };
        const defaults = {
          title: 'Images',
          systemPrompt: '',
          contextTokenLimit: 100000,
          historyMessageLimit: 0,
          requestTraceLimit: 0,
          responseTimeoutSeconds: 120,
          defaultProviderModelId: unknown.id,
          generationParameters: {},
          webSearchEnabled: false,
        };
        const fresh = await chats.create(principal, defaults);
        expect(fresh.imageTokenEstimate).toBe(4096);
        const changed = await chats.update(principal, oldChat, {
          settingsRevision: '7',
          imageTokenEstimate: 8192,
        });
        expect(changed.imageTokenEstimate).toBe(8192);
        await expect(
          chats.update(principal, oldChat, {
            settingsRevision: '7',
            imageTokenEstimate: 4096,
          }),
        ).rejects.toBeInstanceOf(ConversationSettingsConflictError);
        await expect(
          chats.update({ ...principal, id: randomUUID() }, oldChat, {
            settingsRevision: changed.settingsRevision,
            imageTokenEstimate: 4096,
          }),
        ).rejects.toBeInstanceOf(ConversationNotFoundError);
        const switched = await chats.update(principal, oldChat, {
          settingsRevision: changed.settingsRevision,
          defaultProviderModelId: unknown.id,
        });
        expect(switched.imageTokenEstimate).toBe(8192);
        const templates = new ChatTemplatesRepository(db, chats, access);
        let current: ConversationRecord = switched;
        for (const settings of [
          { systemPrompt: 'preset' },
          { imageTokenEstimate: 12288 },
        ]) {
          const preset = await templates.save(
            undefined,
            {
              name: `Preset ${current.settingsRevision}`,
              description: '',
              isEnabled: true,
              providerModelId: unknown.id,
              settings,
            },
            undefined,
            audit.actorId,
          );
          const selection = {
            templateId: preset.id,
            templateVersion: preset.version,
            providerModelId: unknown.id,
            settingsRevision: current.settingsRevision,
          };
          const preview = await templates.preview(
            principal,
            oldChat,
            selection,
          );
          if (!('previewToken' in preview)) throw new Error('Expected preview');
          expect(preview.settings.imageTokenEstimate).toBe(
            settings.imageTokenEstimate ?? current.imageTokenEstimate,
          );
          await templates.preview(
            principal,
            oldChat,
            { ...selection, previewToken: preview.previewToken },
            true,
          );
          current = await chats.detail(principal, oldChat, { limit: 50 });
        }
        expect(current.imageTokenEstimate).toBe(12288);
        const guestPrincipal = { type: 'guest' as const, id: guest };
        const guestChat = await chats.create(guestPrincipal, {
          ...defaults,
          imageTokenEstimate: 6144,
        });
        expect(
          (await chats.detail(guestPrincipal, guestChat.id, { limit: 50 }))
            .imageTokenEstimate,
        ).toBe(6144);
        expect(
          (
            await chats.update(guestPrincipal, guestChat.id, {
              settingsRevision: guestChat.settingsRevision,
              defaultProviderModelId: low.id,
            })
          ).imageTokenEstimate,
        ).toBe(6144);
        const jobs = new ChatJobsRepository(
          db,
          new ChatMessagesRepository(db),
          access,
        );
        const input = {
          principal,
          conversationId: oldChat,
          kind: 'turn' as const,
          idempotencyKey: randomUUID(),
          fingerprint: Buffer.alloc(32, 3),
          settingsRevision: current.settingsRevision,
          maximumGeneratedTextBytes: 2097152,
          startedSessionId: session,
          attachmentIds: [],
          content: 'describe',
          providerModelId: unknown.id,
          modelId: unknown.modelId,
          templateId: connection.templateId,
          parameters: {},
        };
        const started = await jobs.start(input, () => true);
        expect(started.turn?.imageTokenEstimate).toBe(12288);
        expect(
          (
            await sql`SELECT image_token_estimate_snapshot FROM chat_jobs WHERE id=${started.job.id}`
          )[0]?.image_token_estimate_snapshot,
        ).toBe(12288);
        const during = await chats.detail(principal, oldChat, { limit: 50 });
        await expect(
          chats.update(principal, oldChat, {
            settingsRevision: during.settingsRevision,
            imageTokenEstimate: 4096,
          }),
        ).rejects.toBeInstanceOf(ConversationBusyError);
        await jobs.terminal(started.job.id, {
          status: 'completed',
          content: 'answer',
          errorCode: null,
          inputTokens: null,
          outputTokens: null,
        });
        const finished = await chats.detail(principal, oldChat, { limit: 50 });
        const updated = await chats.update(principal, oldChat, {
          settingsRevision: finished.settingsRevision,
          imageTokenEstimate: 4096,
        });
        const regen = await jobs.start(
          {
            ...input,
            kind: 'regenerate',
            idempotencyKey: randomUUID(),
            fingerprint: Buffer.alloc(32, 4),
            settingsRevision: updated.settingsRevision,
            regenerateAssistantMessageId: started.job.assistantMessageId,
          },
          () => true,
        );
        expect(regen.turn?.imageTokenEstimate).toBe(4096);
        expect(
          (
            await sql`SELECT image_token_estimate_snapshot FROM chat_jobs WHERE id=${started.job.id}`
          )[0]?.image_token_estimate_snapshot,
        ).toBe(12288);
        expect(
          (
            await sql`SELECT image_token_estimate_snapshot FROM chat_jobs WHERE id=${regen.job.id}`
          )[0]?.image_token_estimate_snapshot,
        ).toBe(4096);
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
