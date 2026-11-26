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
import {
  ProvidersRepository,
  ProviderInUseError,
} from '../src/providers.repository.js';
import { ProviderActivityService } from '../src/provider-activity.service.js';
import { AccessRepository } from '../src/access.repository.js';
import { ChatsRepository } from '../src/chats.repository.js';
import { ChatTemplatesRepository } from '../src/chat-templates.js';
import { ChatJobsRepository } from '../src/chat-jobs.repository.js';
import { ChatMessagesRepository } from '../src/chat-messages.repository.js';
import { SummarizationRepository } from '../src/summarization.repository.js';
import {
  ModelReasoningInputError,
  type ModelReasoningConfig,
} from '../src/model-reasoning.js';

const databaseUrl = process.env.MODELNARU_TEST_DATABASE_URL;
describe('R4 model reasoning persistence', () => {
  (databaseUrl ? it : it.skip)(
    'preserves model overrides, settings, templates and admitted job snapshots',
    async () => {
      const url = new URL(databaseUrl!);
      if (
        !['127.0.0.1', 'localhost', '::1'].includes(url.hostname) ||
        !url.pathname.endsWith('_test')
      )
        throw new Error('Use loopback *_test database');
      const folder = await mkdtemp(join(tmpdir(), 'modelnaru-r4-reasoning-'));
      const file = join(folder, 'database-url'),
        schema = `r4r_${randomUUID().replaceAll('-', '')}`;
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
        const db = { getClient: () => sql! } as DatabaseService;
        const providers = new ProvidersRepository(db),
          access = new AccessRepository(db),
          chats = new ChatsRepository(db);
        const templates = new ChatTemplatesRepository(db, chats, access);
        const activity = new ProviderActivityService(db);
        const audit = { actorId: 'admin:fixture', ipHash: null };
        const connection = await providers.createCustom(
          {
            name: 'Reasoning',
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
        const discovered = {
          id: 'tenant/alias',
          displayName: '별칭',
          contextWindow: 32768,
          maxOutputTokens: 8192,
          metadata: {},
        };
        const model = (
          await providers.syncModels(connection.id, [discovered], audit)
        ).models[0]!;
        expect(model.reasoningConfig).toBeNull();
        const config: ModelReasoningConfig = {
          mode: 'openai-effort',
          options: ['low', 'high'],
          allowSampling: false,
          tokenParameter: 'max_completion_tokens',
        };
        const configured = await providers.updateModel(
          model.id,
          { isEnabled: true, reasoningConfig: config },
          audit,
        );
        expect(configured.reasoningConfig).toEqual(config);
        expect(
          (await providers.syncModels(connection.id, [discovered], audit))
            .models[0]?.reasoningConfig,
        ).toEqual(config);
        await expect(
          providers.updateModel(
            model.id,
            { reasoningConfig: { mode: 'gemini-level', options: ['low'] } },
            audit,
          ),
        ).rejects.toBeInstanceOf(ModelReasoningInputError);
        const release = await activity.acquire({ modelId: model.id });
        await expect(
          providers.updateModel(model.id, { reasoningConfig: null }, audit),
        ).rejects.toBeInstanceOf(ProviderInUseError);
        await release();
        const user = randomUUID(),
          guest = randomUUID(),
          session = randomUUID();
        await sql`INSERT INTO users(id,username,username_normalized,password_hash) VALUES (${user},'r4reason','r4reason','$argon2id$fixture')`;
        await sql`INSERT INTO guest_principals(id,credential_fingerprint,idle_expires_at,absolute_expires_at) VALUES (${guest},decode(repeat('dd',32),'hex'),now()+interval '1 hour',now()+interval '1 day')`;
        await sql`UPDATE guest_settings SET is_enabled=true,access_code_hash='$argon2id$fixture' WHERE singleton`;
        await sql`INSERT INTO sessions(id,principal_type,user_id,account_key,token_hash,csrf_token_hash,credential_fingerprint,idle_expires_at,absolute_expires_at)
        VALUES (${session},'user',${user},${`user:${user}`},decode(repeat('aa',32),'hex'),decode(repeat('bb',32),'hex'),decode(repeat('cc',32),'hex'),now()+interval '1 hour',now()+interval '1 day')`;
        await sql`INSERT INTO user_model_permissions(user_id,provider_model_id) VALUES (${user},${model.id})`;
        await sql`INSERT INTO guest_model_permissions(provider_model_id) VALUES (${model.id})`;
        const principal = {
          type: 'user' as const,
          id: user,
          username: 'r4reason',
          displayName: null,
        };
        expect(
          (await access.allowedModels(principal))[0]?.reasoningConfig,
        ).toEqual(config);
        expect(
          (
            await access.allowedModels({
              type: 'guest',
              id: guest,
            })
          )[0]?.reasoningConfig,
        ).toEqual(config);
        expect(
          (await new SummarizationRepository(db).listModels())[0]
            ?.reasoningConfig,
        ).toEqual(config);
        const chat = await chats.create(principal, {
          title: 'Reasoning',
          titleSource: 'manual',
          systemPrompt: '',
          contextTokenLimit: 16384,
          historyMessageLimit: 0,
          requestTraceLimit: 0,
          responseTimeoutSeconds: 120,
          defaultProviderModelId: model.id,
          generationParameters: { reasoningEffort: 'low' },
          webSearchEnabled: false,
        });
        expect(
          (await chats.detail(principal, chat.id, { limit: 50 }))
            .generationParameters,
        ).toEqual({ reasoningEffort: 'low' });
        const preset = await templates.save(
          undefined,
          {
            name: 'Reasoning preset',
            description: '',
            isEnabled: true,
            providerModelId: model.id,
            settings: { generationParameters: { reasoningEffort: 'high' } },
          },
          undefined,
          audit.actorId,
        );
        const selection = {
          templateId: preset.id,
          templateVersion: preset.version,
          providerModelId: model.id,
          settingsRevision: chat.settingsRevision,
        };
        const preview = await templates.preview(principal, chat.id, selection);
        if (!('previewToken' in preview)) throw new Error('Expected preview');
        expect(preview.settings.generationParameters).toMatchObject({
          reasoningEffort: 'high',
        });
        await templates.preview(
          principal,
          chat.id,
          { ...selection, previewToken: preview.previewToken },
          true,
        );
        const applied = await chats.detail(principal, chat.id, { limit: 50 });
        expect(applied.generationParameters).toMatchObject({
          reasoningEffort: 'high',
        });
        const staleVersion = (
          await sql<
            { version: string }[]
          >`SELECT xmin::text AS version FROM provider_models WHERE id = ${model.id}`
        )[0]!.version;
        await providers.updateModel(
          model.id,
          { reasoningConfig: { ...config, options: ['low'] } },
          audit,
        );
        const excluded = await templates.preview(principal, chat.id, {
          ...selection,
          settingsRevision: applied.settingsRevision,
        });
        expect(excluded).toHaveProperty('excluded', ['reasoningEffort']);
        // Persisted conversation settings are not rewritten by an administrator's capability edit.
        expect(
          (await chats.detail(principal, chat.id, { limit: 50 }))
            .generationParameters,
        ).toMatchObject({ reasoningEffort: 'high' });
        const jobs = new ChatJobsRepository(
          db,
          new ChatMessagesRepository(db),
          access,
        );
        const input = {
          principal,
          conversationId: chat.id,
          kind: 'turn' as const,
          idempotencyKey: randomUUID(),
          fingerprint: Buffer.alloc(32, 7),
          settingsRevision: applied.settingsRevision,
          maximumGeneratedTextBytes: 2_097_152,
          startedSessionId: session,
          attachmentIds: [],
          content: 'hello',
          providerModelId: model.id,
          modelId: model.modelId,
          templateId: connection.templateId,
          parameters: { reasoningEffort: 'low' },
          modelVersion: staleVersion,
          reasoningConfig: { ...config, options: ['low'] },
        };
        await expect(jobs.start(input, () => true)).rejects.toMatchObject({
          code: 'CHAT_MODEL_CONFLICT',
        });
        expect(await sql`SELECT 1 FROM chat_jobs`).toHaveLength(0);
        const version = (
          await sql<
            { version: string }[]
          >`SELECT xmin::text AS version FROM provider_models WHERE id = ${model.id}`
        )[0]!.version;
        const started = await jobs.start(
          { ...input, modelVersion: version },
          () => true,
        );
        expect(
          (
            await sql`SELECT model_reasoning_snapshot FROM chat_jobs WHERE id = ${started.job.id}`
          )[0]?.model_reasoning_snapshot,
        ).toEqual(input.reasoningConfig);
        await expect(
          providers.updateModel(model.id, { reasoningConfig: null }, audit),
        ).rejects.toBeInstanceOf(ProviderInUseError);
        await jobs.terminal(started.job.id, {
          status: 'cancelled',
          content: '',
          errorCode: 'CHAT_CANCELLED',
          inputTokens: null,
          outputTokens: null,
        });
        await providers.updateModel(model.id, { reasoningConfig: null }, audit);
        expect(
          (await providers.list())[0]?.models[0]?.reasoningConfig,
        ).toBeNull();
        expect(
          (
            await sql`SELECT model_reasoning_snapshot FROM chat_jobs WHERE id = ${started.job.id}`
          )[0]?.model_reasoning_snapshot,
        ).toEqual(input.reasoningConfig);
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
