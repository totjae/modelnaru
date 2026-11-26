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
describe('R4 conversation export', () => {
  (databaseUrl ? it : it.skip)(
    'exports full owned active paths without mutation or private metadata and rejects busy/oversized data',
    async () => {
      const url = new URL(databaseUrl!);
      if (
        !['127.0.0.1', 'localhost', '::1'].includes(url.hostname) ||
        !url.pathname.endsWith('_test')
      )
        throw new Error('Use loopback *_test database');
      const folder = await mkdtemp(join(tmpdir(), 'modelnaru-r4-export-'));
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
          SELECT ${chat.id},${chat.activeBranchId},n,CASE WHEN n%2=0 THEN 'assistant' ELSE 'user' END,
          CASE WHEN n=100 THEN 'failed' WHEN n=98 THEN 'cancelled' ELSE 'completed' END,'한글 code '||n,CASE WHEN n IN (98,100) THEN null ELSE now() END FROM generate_series(1,120) n`;
        const originals = await sql<
          { id: string }[]
        >`SELECT * FROM messages WHERE conversation_id=${chat.id} ORDER BY sequence_number`;
        const oldConversation =
          await sql`SELECT * FROM conversations WHERE id=${chat.id}`;
        const attachment = randomUUID();
        await sql`INSERT INTO attachments(id,conversation_id,message_id,original_name,media_type,file_kind,byte_size,storage_key,extracted_text,text_encoding,status,expires_at)
          VALUES(${attachment},${chat.id},${originals[0]!.id},'한글.txt','text/plain','text',12,${'ab/' + randomUUID()},'must not export extracted text','utf-8','ready',now()-interval '1 day')`;
        await sql`INSERT INTO message_attachment_links(message_id,attachment_id) VALUES(${originals[2]!.id},${attachment})`;
        const doc = await exporter.read(principal, chat.id, false),
          json = serializeExport(doc, 'json');
        expect(doc.messages).toHaveLength(120);
        expect(doc.messages[0]?.attachments[0]).toMatchObject({
          name: '한글.txt',
          byteSize: 12,
        });
        expect(doc.messages[2]?.attachments).toEqual(
          doc.messages[0]?.attachments,
        );
        expect(doc.messages[97]?.status).toBe('cancelled');
        expect(doc.messages[99]?.status).toBe('failed');
        for (const secret of [
          user,
          chat.id,
          attachment,
          'storage_key',
          'extracted_text',
          'must not export',
          'private system prompt',
          'requestParameters',
          'credential',
        ])
          expect(json).not.toContain(secret);
        expect(
          (await exporter.read(principal, chat.id, true)).conversation
            .systemPrompt,
        ).toBe('private system prompt');
        expect(
          (await exporter.read(guestPrincipal, guestChat.id, false)).messages,
        ).toEqual([]);
        await expect(
          exporter.read(principal, privateChat.id, false),
        ).rejects.toMatchObject({ status: 404 });
        await expect(
          exporter.read(guestPrincipal, chat.id, false),
        ).rejects.toMatchObject({ status: 404 });
        expect(
          await sql`SELECT * FROM messages WHERE conversation_id=${chat.id} ORDER BY sequence_number`,
        ).toEqual(originals);
        expect(
          await sql`SELECT * FROM conversations WHERE id=${chat.id}`,
        ).toEqual(oldConversation);
        await sql`UPDATE messages SET status='streaming',completed_at=null WHERE id=${originals[119]!.id}`;
        await expect(
          exporter.read(principal, chat.id, false),
        ).rejects.toMatchObject({ status: 409 });
        await sql`UPDATE messages SET status='completed',completed_at=now() WHERE id=${originals[119]!.id}`;
        await sql`UPDATE messages SET content=repeat('x',1000000) WHERE conversation_id=${chat.id} AND sequence_number<=9`;
        await expect(
          exporter.read(principal, chat.id, false),
        ).rejects.toMatchObject({ status: 413 });
        await sql`UPDATE messages SET content='bounded' WHERE conversation_id=${chat.id}`;
        await sql`INSERT INTO messages(conversation_id,branch_id,sequence_number,role,status,content,completed_at)
          SELECT ${chat.id},${chat.activeBranchId},n,'user','completed','count limit',now() FROM generate_series(121,10001) n`;
        await expect(
          exporter.read(principal, chat.id, false),
        ).rejects.toMatchObject({ status: 413 });
        await chats.deleteMessage(
          principal,
          chat.id,
          originals[50]!.id,
          chat.settingsRevision,
        );
        expect(
          (await exporter.read(principal, chat.id, false)).messages,
        ).toHaveLength(50);
        await chats.deleteMessage(
          principal,
          chat.id,
          originals[0]!.id,
          (await chats.detail(principal, chat.id, { limit: 50 }))
            .settingsRevision,
        );
        expect(
          (await exporter.read(principal, chat.id, false)).messages,
        ).toEqual([]);
        expect(
          (
            await sql`SELECT count(*)::int AS count FROM messages WHERE conversation_id=${chat.id}`
          )[0]?.count,
        ).toBe(10001);
        const controller = new AbortController();
        controller.abort();
        await expect(
          exporter.read(principal, chat.id, false, controller.signal),
        ).rejects.toMatchObject({ name: 'AbortError' });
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
