import { randomBytes, randomUUID } from 'node:crypto';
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
import { ProviderActivityService } from '../src/provider-activity.service.js';
import { encryptProviderSecret } from '../src/provider-credentials.js';
import {
  ProvidersRepository,
  ProviderInUseError,
  ProviderNotFoundError,
  ProviderModelReadOnlyError,
} from '../src/providers.repository.js';
import type { DatabaseService } from '../src/database.service.js';

const databaseUrl = process.env.MODELNARU_TEST_DATABASE_URL;
const audit = { actorId: 'admin:fixture', ipHash: null };

describe('R4 custom model lifecycle PostgreSQL', () => {
  (databaseUrl ? it : it.skip)(
    'preserves custom edits, deletion and history across synchronization and races',
    async () => {
      const url = new URL(databaseUrl!);
      if (
        !['127.0.0.1', 'localhost', '::1'].includes(url.hostname) ||
        !url.pathname.endsWith('_test')
      )
        throw new Error('Use a loopback *_test database');
      const folder = await mkdtemp(join(tmpdir(), 'modelnaru-r4-model-'));
      const schema = `r4m_${randomUUID().replaceAll('-', '')}`;
      const file = join(folder, 'database-url');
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
        let preservedModel: string | undefined;
        let preservedBefore: unknown;
        for (const migration of migrations) {
          if (migration.sql.includes('ADD COLUMN is_customized')) {
            const connectionId = randomUUID();
            preservedModel = randomUUID();
            await sql`INSERT INTO provider_connections(id,template_id,kind,protocol,name,base_url,auth_mode,destination_kind,status)
              VALUES (${connectionId},'custom-openai','custom','openai-chat-completions','Pre-migration','https://fixture.example/v1','none','public','ready')`;
            await sql`INSERT INTO provider_models(id,provider_connection_id,model_id,display_name,context_window,max_output_tokens,is_enabled,source)
              VALUES (${preservedModel},${connectionId},'legacy','기존 모델',16384,4096,true,'discovered')`;
            preservedBefore =
              await sql`SELECT to_jsonb(m) AS value FROM provider_models m WHERE id = ${preservedModel}`;
          }
          await sql.begin(async (tx) => {
            await tx.unsafe(migration.sql);
          });
          if (migration.sql.includes('ADD COLUMN is_customized')) {
            expect(
              await sql`SELECT to_jsonb(m) - 'deleted_at' - 'is_customized' AS value FROM provider_models m WHERE id = ${preservedModel!}`,
            ).toEqual(preservedBefore);
          }
        }
        const database = { getClient: () => sql! } as DatabaseService;
        const repository = new ProvidersRepository(database);
        const activity = new ProviderActivityService(database);
        const custom = await repository.createCustom(
          {
            name: 'Custom CRUD',
            authMode: 'none',
            credential: null,
            credentialHint: null,
            destination: {
              baseUrl: 'http://192.168.1.10:11434/v1',
              destinationKind: 'local',
              approvedLocalIp: '192.168.1.10',
              approvedLocalPort: 11434,
            },
          },
          audit,
        );
        const discovered = {
          id: 'gp-original',
          displayName: 'Discovered',
          contextWindow: 16384,
          maxOutputTokens: 4096,
          metadata: {},
        };
        const synced = await repository.syncModels(
          custom.id,
          [discovered],
          audit,
        );
        const model = synced.models[0]!;
        const manual = await repository.addManualModel(
          custom.id,
          {
            modelId: 'manual',
            displayName: '수동',
            contextWindow: null,
            maxOutputTokens: null,
          },
          audit,
        );
        await repository.updateModel(model.id, { isEnabled: true }, audit);
        const release = await activity.acquire({ modelId: model.id });
        await expect(
          repository.updateModel(model.id, { modelId: 'blocked' }, audit),
        ).rejects.toBeInstanceOf(ProviderInUseError);
        await expect(
          repository.deleteModel(model.id, audit),
        ).rejects.toBeInstanceOf(ProviderInUseError);
        await release();
        await expect(
          repository.updateModel(
            model.id,
            { modelId: 'manual', displayName: 'rollback' },
            audit,
          ),
        ).rejects.toMatchObject({ code: '23505' });
        expect(await sql`SELECT * FROM provider_model_exclusions`).toHaveLength(
          0,
        );
        const edited = await repository.updateModel(
          model.id,
          {
            modelId: 'gp-renamed',
            displayName: '고정 이름',
            contextWindow: 32768,
            maxOutputTokens: null,
          },
          audit,
        );
        expect(edited).toMatchObject({
          id: model.id,
          source: 'discovered',
          isEnabled: true,
          contextWindow: 32768,
          maxOutputTokens: null,
        });
        const resynced = await repository.syncModels(
          custom.id,
          [
            discovered,
            { ...discovered, id: 'gp-renamed', displayName: 'overwrite' },
          ],
          audit,
        );
        expect(resynced.models).toHaveLength(2);
        expect(resynced.models.find((m) => m.id === model.id)).toEqual(edited);
        const missing = await repository.syncModels(custom.id, [], audit);
        expect(missing.models.find((m) => m.id === model.id)?.isAvailable).toBe(
          true,
        );
        expect(
          (
            await repository.updateModel(
              manual.id,
              {
                modelId: 'manual-updated',
                displayName: null,
                contextWindow: 8192,
                maxOutputTokens: 2048,
              },
              audit,
            )
          ).source,
        ).toBe('manual');
        const user = randomUUID(),
          chat = randomUUID(),
          branch = randomUUID(),
          message = randomUUID();
        await sql.begin(async (tx) => {
          await tx`INSERT INTO users(id,username,username_normalized,password_hash) VALUES (${user},'r4muser','r4muser','$argon2id$fixture')`;
          await tx`INSERT INTO conversations(id,user_id,active_branch_id,default_provider_model_id) VALUES (${chat},${user},${branch},${model.id})`;
          await tx`INSERT INTO conversation_branches(id,conversation_id) VALUES (${branch},${chat})`;
          await tx`INSERT INTO messages(id,conversation_id,branch_id,sequence_number,role,status,content,provider_model_id,provider_template_id_snapshot,model_id_snapshot,completed_at)
          VALUES (${message},${chat},${branch},1,'assistant','completed','Keep answer',${model.id},'custom','gp-original',now())`;
          await tx`INSERT INTO usage_events(assistant_message_id,principal_type,principal_id,principal_label,provider_model_id,provider_template_id_snapshot,model_id_snapshot,status,completed_at,input_tokens,output_tokens)
          VALUES (${message},'user',${user},'r4muser',${model.id},'custom','gp-original','completed',now(),10,5)`;
          await tx`INSERT INTO model_favorites(user_id,provider_model_id) VALUES (${user},${model.id})`;
          await tx`INSERT INTO user_model_permissions(user_id,provider_model_id,is_allowed) VALUES (${user},${model.id},true)`;
          await tx`UPDATE summarization_settings SET provider_model_id = ${model.id}`;
          await tx`UPDATE title_generation_settings SET provider_model_id = ${model.id}`;
          await tx`INSERT INTO chat_templates(name,provider_model_id,settings) VALUES ('Keep template',${model.id},'{"systemPrompt":"Keep prompt"}')`;
        });
        const before =
          await sql`SELECT to_jsonb(m) AS value FROM messages m WHERE id = ${message}`;
        const usage =
          await sql`SELECT to_jsonb(u) AS value FROM usage_events u WHERE assistant_message_id = ${message}`;
        await repository.deleteModel(model.id, audit);
        await repository.deleteModel(model.id, audit);
        expect(
          await sql`SELECT to_jsonb(m) AS value FROM messages m WHERE id = ${message}`,
        ).toEqual(before);
        expect(
          await sql`SELECT to_jsonb(u) AS value FROM usage_events u WHERE assistant_message_id = ${message}`,
        ).toEqual(usage);
        expect(
          (
            await sql`SELECT default_provider_model_id FROM conversations WHERE id = ${chat}`
          )[0]?.default_provider_model_id,
        ).toBe(model.id);
        expect(
          await sql`SELECT 1 FROM model_favorites WHERE provider_model_id = ${model.id}`,
        ).toHaveLength(1);
        expect(
          await sql`SELECT 1 FROM user_model_permissions WHERE provider_model_id = ${model.id}`,
        ).toHaveLength(1);
        expect(
          (
            await sql`SELECT provider_model_id, settings, version FROM chat_templates`
          )[0],
        ).toMatchObject({
          provider_model_id: null,
          settings: { systemPrompt: 'Keep prompt' },
          version: '2',
        });
        expect(
          (await sql`SELECT provider_model_id FROM summarization_settings`)[0]
            ?.provider_model_id,
        ).toBeNull();
        expect(
          (
            await sql`SELECT provider_model_id FROM title_generation_settings`
          )[0]?.provider_model_id,
        ).toBeNull();
        await expect(
          activity.acquire({ modelId: model.id }),
        ).rejects.toBeInstanceOf(ProviderNotFoundError);
        await expect(
          repository.updateModel(model.id, { isEnabled: true }, audit),
        ).rejects.toBeInstanceOf(ProviderNotFoundError);
        const afterDeleteSync = await repository.syncModels(
          custom.id,
          [discovered, { ...discovered, id: 'gp-renamed' }],
          audit,
        );
        expect(afterDeleteSync.models).toHaveLength(1);
        const recreated = await repository.addManualModel(
          custom.id,
          {
            modelId: 'gp-renamed',
            displayName: null,
            contextWindow: null,
            maxOutputTokens: null,
          },
          audit,
        );
        expect(recreated.id).not.toBe(model.id);
        expect(
          (
            await sql`SELECT deleted_at FROM provider_models WHERE id = ${model.id}`
          )[0]?.deleted_at,
        ).toBeTruthy();
        await repository.deleteModel(manual.id, audit);
        const builtin = await repository.create(
          {
            name: 'Builtin',
            templateId: 'openai',
            baseUrl: 'https://api.openai.com/v1',
            credential: encryptProviderSecret(
              randomBytes(32),
              'synthetic-test-key',
            ),
            credentialHint: '-key',
            models: [discovered],
          },
          audit,
        );
        const builtinModel = builtin.models[0]!;
        await expect(
          repository.updateModel(
            builtinModel.id,
            { displayName: 'denied' },
            audit,
          ),
        ).rejects.toBeInstanceOf(ProviderModelReadOnlyError);
        await expect(
          repository.deleteModel(builtinModel.id, audit),
        ).rejects.toBeInstanceOf(ProviderModelReadOnlyError);
        await repository.updateModel(
          builtinModel.id,
          { isEnabled: true },
          audit,
        );
        // A caller queued behind deletion must re-read model state after acquiring the parent lock.
        await repository.updateModel(recreated.id, { isEnabled: true }, audit);
        let unlock!: () => void, locked!: () => void;
        const gate = new Promise<void>((done) => {
          unlock = done;
        });
        const ready = new Promise<void>((done) => {
          locked = done;
        });
        const deleting = sql.begin(async (tx) => {
          await tx`SELECT id FROM provider_connections WHERE id = ${custom.id} FOR UPDATE`;
          locked();
          await gate;
          await tx`UPDATE provider_models SET deleted_at = now(), is_enabled = false, is_available = false WHERE id = ${recreated.id}`;
        });
        await ready;
        const acquiring = activity.acquire({ modelId: recreated.id });
        const rejected = expect(acquiring).rejects.toBeInstanceOf(
          ProviderNotFoundError,
        );
        try {
          await expect
            .poll(
              async () => {
                const waiting = await sql!<
                  { count: number }[]
                >`SELECT count(*)::int AS count FROM pg_stat_activity
              WHERE datname = current_database() AND wait_event_type = 'Lock'
                AND query LIKE '%AND m.is_enabled AND m.is_available FOR UPDATE OF c%'`;
                return waiting[0]?.count;
              },
              { timeout: 5000 },
            )
            .toBeGreaterThan(0);
        } finally {
          unlock();
        }
        await deleting;
        await rejected;
        expect(await sql`SELECT 1 FROM provider_operations`).toHaveLength(0);
        expect(
          (await repository.list()).find((c) => c.id === custom.id)?.models,
        ).toHaveLength(0);
      } finally {
        await sql?.end();
        if (bootstrap) {
          await bootstrap.unsafe(`DROP SCHEMA IF EXISTS "${schema}" CASCADE`);
          await bootstrap.end();
        }
        await rm(folder, { recursive: true, force: true });
      }
    },
    60000,
  );
});
