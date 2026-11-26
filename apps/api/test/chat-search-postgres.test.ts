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
import { ChatSearchRepository } from '../src/chat-search.js';
const databaseUrl = process.env.MODELNARU_TEST_DATABASE_URL;
describe('R4 owned conversation search', () => {
  (databaseUrl ? it : it.skip)(
    'searches full active paths with literal text, stable pages, ownership and bounded latency',
    async () => {
      const url = new URL(databaseUrl!);
      if (
        !['127.0.0.1', 'localhost', '::1'].includes(url.hostname) ||
        !url.pathname.endsWith('_test')
      )
        throw new Error('Use loopback *_test database');
      const folder = await mkdtemp(join(tmpdir(), 'modelnaru-r4-search-'));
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
          search = new ChatSearchRepository(db);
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
          systemPrompt: '',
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
        await sql`INSERT INTO messages(conversation_id,branch_id,sequence_number,role,status,content,created_at,completed_at)
          SELECT ${chat.id},${chat.activeBranchId},n,CASE WHEN n%2=0 THEN 'assistant' ELSE 'user' END,'completed','검색 대화 needle '||n,
          timestamptz '2026-11-26T00:00:00Z'+n*interval '1 microsecond',now() FROM generate_series(1,10000) n`;
        for (const [conversation, content] of [
          [privateChat, 'needle private secret'],
          [guestChat, 'needle guest only'],
        ] as const)
          await sql`INSERT INTO messages(conversation_id,branch_id,sequence_number,role,status,content,completed_at) VALUES(${conversation.id},${conversation.activeBranchId},1,'user','completed',${content},now())`;
        const expected = await sql<
          { id: string }[]
        >`SELECT id FROM messages WHERE conversation_id=${chat.id} ORDER BY created_at DESC,id DESC LIMIT 150`;
        const seen: string[] = [];
        let cursor: string | undefined;
        for (let page = 0; page < 3; page++) {
          const result = await search.search(principal, {
            query: 'NEEDLE',
            limit: 50,
            ...(cursor ? { cursor } : {}),
          });
          expect(
            result.results.every((row) => row.conversationId === chat.id),
          ).toBe(true);
          seen.push(...result.results.map((row) => row.messageId));
          cursor = result.nextCursor ?? undefined;
        }
        expect(seen).toEqual(expected.map((row) => row.id));
        expect(new Set(seen).size).toBe(150);
        expect(
          (
            await search.search(guestPrincipal, { query: 'needle', limit: 20 })
          ).results.map((r) => r.conversationId),
        ).toEqual([guestChat.id]);
        expect(
          (
            await search.search(principal, {
              query: 'private secret',
              limit: 20,
            })
          ).results,
        ).toEqual([]);
        const old = (
          await sql<
            { id: string }[]
          >`SELECT id FROM messages WHERE conversation_id=${chat.id} AND sequence_number=10`
        )[0]!.id;
        const literal = '유니콘%_' + String.fromCharCode(92),
          long = '앞'.repeat(5000) + literal + '뒤'.repeat(8000);
        await sql`UPDATE messages SET content=${long} WHERE id=${old}`;
        const literalFound = await search.search(principal, {
          query: literal,
          limit: 20,
        });
        expect(literalFound.results.map((row) => row.messageId)).toEqual([old]);
        expect(literalFound.results[0]!.snippet).toContain(literal);
        expect(literalFound.results[0]!.snippet.length).toBeLessThanOrEqual(
          240,
        );
        const context = await search.context(principal, chat.id, old);
        expect(context.messages).toHaveLength(21);
        expect(context.messages.find((m) => m.id === old)?.content).toBe(long);
        await expect(
          search.context({ ...principal, id: other }, chat.id, old),
        ).rejects.toMatchObject({
          status: 404,
          response: { error: { code: 'CHAT_NOT_FOUND' } },
        });
        await expect(
          search.context(guestPrincipal, chat.id, old),
        ).rejects.toMatchObject({
          status: 404,
          response: { error: { code: 'CHAT_NOT_FOUND' } },
        });
        const samples: number[] = [];
        for (let i = 0; i < 5; i++) {
          const start = performance.now();
          await search.search(principal, { query: 'needle', limit: 20 });
          samples.push(Math.round(performance.now() - start));
        }
        await writeFile(
          resolve(process.cwd(), '../../tmp/r4-search-performance.json'),
          JSON.stringify(
            {
              messages: 10002,
              samplesMs: samples,
              medianMs: [...samples].sort((a, b) => a - b)[2],
              maximumMs: Math.max(...samples),
            },
            null,
            2,
          ),
        );
        expect(Math.max(...samples)).toBeLessThan(3000);
        const cut = (
          await sql<
            { id: string }[]
          >`SELECT id FROM messages WHERE conversation_id=${chat.id} AND sequence_number=51`
        )[0]!.id;
        const stale = (
          await search.search(principal, { query: 'needle 9999', limit: 20 })
        ).results[0]!;
        await chats.deleteMessage(
          principal,
          chat.id,
          cut,
          chat.settingsRevision,
        );
        expect(
          (await search.search(principal, { query: 'needle', limit: 50 }))
            .results,
        ).toHaveLength(49);
        await expect(
          search.context(principal, chat.id, stale.messageId),
        ).rejects.toMatchObject({
          status: 404,
          response: { error: { code: 'CHAT_NOT_FOUND' } },
        });
        expect(
          (
            await search.search(principal, { query: literal, limit: 20 })
          ).results.map((r) => r.messageId),
        ).toEqual([old]);
        const first = (
          await sql<
            { id: string }[]
          >`SELECT id FROM messages WHERE conversation_id=${chat.id} AND sequence_number=1`
        )[0]!.id;
        await chats.deleteMessage(
          principal,
          chat.id,
          first,
          (await chats.detail(principal, chat.id, { limit: 50 }))
            .settingsRevision,
        );
        expect(
          (await search.search(principal, { query: literal, limit: 20 }))
            .results,
        ).toEqual([]);
        expect(
          (await search.search(principal, { query: 'needle', limit: 50 }))
            .results,
        ).toEqual([]);
        expect(
          (
            await sql`SELECT count(*)::int AS count FROM messages WHERE conversation_id=${chat.id}`
          )[0]?.count,
        ).toBe(10000);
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
