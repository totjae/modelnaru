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
  ProviderDiagnosticStaleError,
} from '../src/providers.repository.js';
import type { DatabaseService } from '../src/database.service.js';

const databaseUrl = process.env.MODELNARU_TEST_DATABASE_URL;
const audit = { actorId: 'admin:fixture', ipHash: null };

describe('R4 Provider lifecycle PostgreSQL', () => {
  (databaseUrl ? it : it.skip)(
    'serializes credential use and deletion, preserves history and releases names',
    async () => {
      const url = new URL(databaseUrl!);
      if (
        !['127.0.0.1', 'localhost', '::1'].includes(url.hostname) ||
        !url.pathname.endsWith('_test')
      )
        throw new Error('Use a loopback *_test database');
      const folder = await mkdtemp(join(tmpdir(), 'modelnaru-r4-provider-'));
      const schema = `r4_${randomUUID().replaceAll('-', '')}`;
      const file = join(folder, 'database-url');
      let bootstrap: DatabaseClient | undefined;
      let sql: DatabaseClient | undefined;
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
        const database = {
          getClient: () => sql!,
          ready: async () => {},
        } as unknown as DatabaseService;
        const repository = new ProvidersRepository(database);
        const activity = new ProviderActivityService(database);
        const key = encryptProviderSecret(
          randomBytes(32),
          'synthetic-provider-key',
        );
        const create = (name: string) =>
          repository.create(
            {
              name,
              templateId: 'openai',
              baseUrl: 'https://api.openai.com/v1',
              credential: key,
              credentialHint: '-key',
              models: [
                {
                  id: 'fixture-model',
                  displayName: 'Fixture',
                  contextWindow: 16384,
                  maxOutputTokens: 4096,
                  metadata: {},
                },
              ],
            },
            audit,
          );
        const connection = await create('Keep history');
        const model = connection.models[0]!;
        await repository.updateModel(model.id, { isEnabled: true }, audit);
        const release = await activity.acquire({ modelId: model.id });
        await expect(
          repository.delete(connection.id, audit),
        ).rejects.toBeInstanceOf(ProviderInUseError);
        const rotated = encryptProviderSecret(
          randomBytes(32),
          'synthetic-new-key',
        );
        await expect(
          repository.update(
            connection.id,
            { name: 'Must roll back', credential: rotated },
            audit,
          ),
        ).rejects.toBeInstanceOf(ProviderInUseError);
        expect(
          (await repository.findCredential(connection.id))?.ciphertext,
        ).toEqual(key.ciphertext);
        expect((await repository.list())[0]?.name).toBe('Keep history');
        await release();
        await release(); // cleanup is idempotent
        const updated = await repository.update(
          connection.id,
          { name: 'Keep history', credential: rotated, credentialHint: '-new' },
          audit,
        );
        expect(JSON.stringify(updated)).not.toMatch(
          /ciphertext|authTag|nonce|synthetic-new-key/,
        );
        expect(
          (await repository.findCredential(connection.id))?.ciphertext,
        ).toEqual(rotated.ciphertext);
        const duplicate = await create('Duplicate');
        await expect(
          repository.update(
            connection.id,
            { name: 'Duplicate', credential: key },
            audit,
          ),
        ).rejects.toMatchObject({ code: '23505' });
        expect(
          (await repository.findCredential(connection.id))?.ciphertext,
        ).toEqual(rotated.ciphertext);

        const user = randomUUID(),
          chat = randomUUID(),
          branch = randomUUID(),
          message = randomUUID();
        await sql.begin(async (tx) => {
          await tx`INSERT INTO users(id,username,username_normalized,password_hash) VALUES (${user},'r4user','r4user','$argon2id$fixture')`;
          await tx`INSERT INTO conversations(id,user_id,active_branch_id,default_provider_model_id)
          VALUES (${chat},${user},${branch},${model.id})`;
          await tx`INSERT INTO conversation_branches(id,conversation_id) VALUES (${branch},${chat})`;
          await tx`INSERT INTO messages(id,conversation_id,branch_id,sequence_number,role,status,content,provider_model_id,
          provider_template_id_snapshot,model_id_snapshot,completed_at)
          VALUES (${message},${chat},${branch},1,'assistant','completed','Keep answer',${model.id},'openai','fixture-model',now())`;
          await tx`INSERT INTO usage_events(assistant_message_id,principal_type,principal_id,principal_label,provider_model_id,
          provider_template_id_snapshot,model_id_snapshot,status,completed_at,input_tokens,output_tokens)
          VALUES (${message},'user',${user},'r4user',${model.id},'openai','fixture-model','completed',now(),10,5)`;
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
        expect(await repository.deletionImpact(connection.id)).toEqual({
          name: 'Keep history',
          modelCount: 1,
          conversationCount: 1,
          templateCount: 1,
          usedForTitle: true,
          usedForSummary: true,
        });
        await repository.delete(connection.id, audit);
        await repository.delete(connection.id, audit);
        expect(
          await sql`SELECT to_jsonb(m) AS value FROM messages m WHERE id = ${message}`,
        ).toEqual(before);
        expect(
          await sql`SELECT to_jsonb(u) AS value FROM usage_events u WHERE assistant_message_id = ${message}`,
        ).toEqual(usage);
        const tombstone =
          await sql`SELECT deleted_at,is_enabled,credential_ciphertext,credential_nonce,credential_auth_tag,credential_hint FROM provider_connections WHERE id = ${connection.id}`;
        expect(tombstone[0]).toMatchObject({
          is_enabled: false,
          credential_ciphertext: null,
          credential_nonce: null,
          credential_auth_tag: null,
          credential_hint: null,
        });
        expect(tombstone[0]?.deleted_at).toBeTruthy();
        expect(await repository.findCredential(connection.id)).toBeUndefined();
        expect(
          (await repository.list()).some((c) => c.id === connection.id),
        ).toBe(false);
        await expect(
          repository.update(connection.id, { isEnabled: true }, audit),
        ).rejects.toBeInstanceOf(ProviderNotFoundError);
        await expect(
          repository.updateModel(model.id, { isEnabled: true }, audit),
        ).rejects.toBeInstanceOf(ProviderNotFoundError);
        await expect(
          repository.syncModels(connection.id, [], audit),
        ).rejects.toBeInstanceOf(ProviderNotFoundError);
        await expect(
          activity.acquire({ modelId: model.id }),
        ).rejects.toBeInstanceOf(ProviderNotFoundError);
        expect(
          (
            await sql`SELECT default_provider_model_id FROM conversations WHERE id = ${chat}`
          )[0]?.default_provider_model_id,
        ).toBe(model.id);
        expect(
          (
            await sql`SELECT count(*)::int AS total FROM model_favorites WHERE provider_model_id = ${model.id}`
          )[0]?.total,
        ).toBe(1);
        expect(
          (
            await sql`SELECT count(*)::int AS total FROM user_model_permissions WHERE provider_model_id = ${model.id}`
          )[0]?.total,
        ).toBe(1);
        expect(
          (await sql`SELECT provider_model_id FROM summarization_settings`)[0]
            ?.provider_model_id,
        ).toBeNull();
        expect(
          (
            await sql`SELECT provider_model_id FROM title_generation_settings`
          )[0]?.provider_model_id,
        ).toBeNull();
        expect(
          (
            await sql`SELECT provider_model_id,version::int,settings FROM chat_templates`
          )[0],
        ).toEqual({
          provider_model_id: null,
          version: 2,
          settings: { systemPrompt: 'Keep prompt' },
        });
        expect(
          (
            await sql`SELECT count(*)::int AS total FROM audit_logs WHERE target_id = ${connection.id} AND action='provider.deleted'`
          )[0]?.total,
        ).toBe(1);
        expect((await create('Keep history')).id).not.toBe(connection.id);

        const raced = await Promise.allSettled([
          repository.delete(duplicate.id, audit),
          activity.acquire({ connectionId: duplicate.id }),
        ]);
        expect(raced.filter((r) => r.status === 'fulfilled')).toHaveLength(1);
        if (
          raced[1].status === 'fulfilled' &&
          typeof raced[1].value === 'function'
        )
          await raced[1].value();
        const destination = {
          baseUrl: 'http://192.168.1.10:8080/v1',
          destinationKind: 'local' as const,
          approvedLocalIp: '192.168.1.10',
          approvedLocalPort: 8080,
        };
        const custom = await repository.createCustom(
          {
            name: 'Custom',
            destination,
            authMode: 'none',
            credential: null,
            credentialHint: null,
          },
          audit,
        );
        const version = (await repository.findCustom(custom.id))!.version;
        await repository.update(custom.id, { name: 'Custom renamed' }, audit);
        await expect(
          repository.updateCustom(
            custom.id,
            {
              destination,
              authMode: 'none',
              credential: null,
              credentialHint: null,
              connectionChanged: false,
              expectedVersion: version,
            },
            audit,
          ),
        ).rejects.toBeInstanceOf(ProviderDiagnosticStaleError);
        await activity.acquire({ connectionId: custom.id }); // simulate process death
        await activity.onModuleInit();
        expect(
          (await sql`SELECT count(*)::int AS total FROM provider_operations`)[0]
            ?.total,
        ).toBe(0);
        await repository.delete(custom.id, audit);
      } finally {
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
