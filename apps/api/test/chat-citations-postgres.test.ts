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
import { ChatsRepository } from '../src/chats.repository.js';
import { ChatExportRepository, serializeExport } from '../src/chat-export.js';
const databaseUrl = process.env.MODELNARU_TEST_DATABASE_URL;
describe('R4 citation migration and read paths', () => {
  (databaseUrl ? it : it.skip)(
    'preserves prior rows and restores citations in detail and export without leaking other branches',
    async () => {
      const url = new URL(databaseUrl!);
      if (
        !['127.0.0.1', 'localhost', '::1'].includes(url.hostname) ||
        !url.pathname.endsWith('_test')
      )
        throw new Error('Use loopback *_test database');
      const folder = await mkdtemp(join(tmpdir(), 'modelnaru-r4-citations-'));
      const file = join(folder, 'database-url'),
        schema = `r4s_${randomUUID().replaceAll('-', '')}`;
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
          if (!migration.version.startsWith('0027'))
            await sql.begin(async (tx) => {
              await tx.unsafe(migration.sql);
            });
        const db = { getClient: () => sql! } as DatabaseService,
          chats = new ChatsRepository(db),
          exporter = new ChatExportRepository(db);
        const user = randomUUID(),
          other = randomUUID(),
          guest = randomUUID();
        await sql`INSERT INTO users(id,username,username_normalized,password_hash) VALUES(${user},'search','search','$argon2id$fixture'),(${other},'other','other','$argon2id$fixture')`;
        await sql`INSERT INTO guest_principals(id,credential_fingerprint,idle_expires_at,absolute_expires_at) VALUES(${guest},decode(repeat('ab',32),'hex'),now()+interval '1 hour',now()+interval '1 day')`;
        const principal = {
            type: 'user' as const,
            id: user,
            username: 'search',
            displayName: null,
          },
          guestPrincipal = { type: 'guest' as const, id: guest };
        const defaults = {
          title: 'Search corpus',
          systemPrompt: 'private system prompt',
          contextTokenLimit: 100000,
          historyMessageLimit: 0,
          requestTraceLimit: 0,
          responseTimeoutSeconds: 120,
          defaultProviderModelId: null,
          generationParameters: {},
          webSearchEnabled: false,
        };
        const chat = await chats.create(principal, defaults),
          privateChat = await chats.create(
            { ...principal, id: other },
            defaults,
          ),
          guestChat = await chats.create(guestPrincipal, defaults);

        await sql`INSERT INTO messages(conversation_id,branch_id,sequence_number,role,status,content,completed_at)
          VALUES(${chat.id},${chat.activeBranchId},1,'user','completed','question',now()),(${chat.id},${chat.activeBranchId},2,'assistant','completed','answer',now())`;
        const originals = await sql<
          { id: string; role: string }[]
        >`SELECT * FROM messages WHERE conversation_id=${chat.id} ORDER BY sequence_number`;
        const before =
          await sql`SELECT * FROM conversations WHERE id=${chat.id}`;
        const migration = (
          await loadMigrationPlan(
            resolve(process.cwd(), '../../packages/database/migrations'),
          )
        ).find((m) => m.version.startsWith('0027'))!;
        await sql.begin(async (tx) => {
          await tx.unsafe(migration.sql);
        });
        expect(
          await sql`SELECT * FROM messages WHERE conversation_id=${chat.id} ORDER BY sequence_number`,
        ).toEqual(
          originals.map((m) => ({
            ...m,
            citations: { sources: [], truncated: false },
          })),
        );
        expect(
          await sql`SELECT * FROM conversations WHERE id=${chat.id}`,
        ).toEqual(before);
        const citations = {
          sources: [
            {
              url: 'https://example.test/한글',
              title: 'source <script>',
              provider: 'gemini',
            },
          ],
          truncated: false,
        };
        await sql`UPDATE messages SET citations=${sql.json(citations)} WHERE id=${originals[1]!.id}`;
        const detail = await chats.detail(principal, chat.id, { limit: 50 });
        expect(detail.messages[1]?.citations).toEqual(citations);
        const doc = await exporter.read(principal, chat.id, false);
        expect(doc.messages[1]?.citations).toEqual(citations);
        expect(
          JSON.parse(serializeExport(doc, 'json')).messages[1].citations,
        ).toEqual(citations);
        expect(serializeExport(doc, 'markdown')).toContain('### 출처');
        await expect(
          sql`UPDATE messages SET citations='{"sources":{},"truncated":false}'::jsonb WHERE id=${originals[1]!.id}`,
        ).rejects.toBeDefined();
        await expect(
          exporter.read(principal, privateChat.id, false),
        ).rejects.toMatchObject({ status: 404 });
        expect(
          (await exporter.read(guestPrincipal, guestChat.id, false)).messages,
        ).toEqual([]);
        await chats.deleteMessage(
          principal,
          chat.id,
          originals[0]!.id,
          chat.settingsRevision,
        );
        expect(
          (await exporter.read(principal, chat.id, false)).messages,
        ).toEqual([]);
        expect(
          (
            await sql`SELECT citations FROM messages WHERE id=${originals[1]!.id}`
          )[0]?.citations,
        ).toEqual(citations);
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
