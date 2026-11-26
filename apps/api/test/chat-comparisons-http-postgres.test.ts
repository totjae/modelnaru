import type { ComparisonView } from '../src/chat-comparisons.js';
import { createHash, randomBytes, randomUUID } from 'node:crypto';
import { spawn, type ChildProcess } from 'node:child_process';
import { createServer, type Server, type ServerResponse } from 'node:http';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { pathToFileURL } from 'node:url';

import {
  createDatabaseClient,
  loadMigrationPlan,
  type DatabaseClient,
} from '@modelnaru/database';
import type { LoadedConfig } from '@modelnaru/config';
import { describe, expect, it } from 'vitest';

import { encryptProviderSecret } from '../src/provider-credentials.js';

const databaseUrl = process.env.MODELNARU_TEST_DATABASE_URL;
const databaseIt = databaseUrl ? it : it.skip;

async function listen(server: Server): Promise<number> {
  await new Promise<void>((resolve, reject) =>
    server.listen(0, '127.0.0.1', resolve).once('error', reject),
  );
  const address = server.address();
  if (!address || typeof address === 'string') throw new Error('No TCP port');
  return address.port;
}

async function until<T>(
  read: () => Promise<T> | T,
  accepts: (value: T) => boolean,
  timeout = 15_000,
): Promise<T> {
  const end = Date.now() + timeout;
  let value: T;
  do {
    value = await read();
    if (accepts(value)) return value;
    await delay(50);
  } while (Date.now() < end);
  throw new Error(
    `Timed out waiting for condition; last value: ${JSON.stringify(value)}`,
  );
}

type Job = {
  citations?: { sources: { url: string }[]; truncated: boolean };
  id: string;
  status: string;
  revision: string;
  content: string;
  errorCode: string | null;
  inputTokens: number | null;
  outputTokens: number | null;
  assistantMessageId: string;
};
describe('R4 comparison HTTP with isolated PostgreSQL and mock Provider', () => {
  databaseIt(
    'executes identical frozen context sequentially with idempotency, quota, cancel, failure, choice and restart',
    async () => {
      const parsed = new URL(databaseUrl!);
      if (
        !['127.0.0.1', 'localhost', '::1'].includes(parsed.hostname) ||
        !parsed.pathname.endsWith('_test')
      )
        throw new Error(
          'MODELNARU_TEST_DATABASE_URL must point to a loopback *_test database',
        );

      const folder = await mkdtemp(
        join(tmpdir(), 'modelnaru-r4-compare-http-'),
      );
      const schema = `n06_http_${randomUUID().replaceAll('-', '')}`;
      const dbFile = join(folder, 'database-url');
      const keyFile = join(folder, 'provider-key');
      const configFile = join(folder, 'config.yaml');
      const shimFile = join(folder, 'mock-fetch.mjs');
      const masterKey = randomBytes(32);
      const sessionToken = randomBytes(32).toString('base64url');
      const csrfToken = randomBytes(32).toString('base64url');
      const cookie = `modelnaru_session=${sessionToken}; modelnaru_csrf=${csrfToken}`;
      const sha = (value: string) =>
        createHash('sha256').update(value).digest();
      let bootstrap: DatabaseClient | undefined;
      let sql: DatabaseClient | undefined;
      let api: ChildProcess | undefined;
      let mock: Server | undefined;
      const pending: ServerResponse[] = [];
      let calls = 0;
      const providerBodies: Array<{
        reasoning_effort?: string;
        messages: Array<{ role: string; content: string }>;
      }> = [];
      let apiOutput = '';
      const apiPortServer = createServer();
      const apiPort = await listen(apiPortServer);
      await new Promise<void>((resolve) =>
        apiPortServer.close(() => resolve()),
      );
      const base = `http://127.0.0.1:${apiPort}/api`;
      const requestAs = (
        path: string,
        identityCookie: string,
        identityCsrf: string,
        init: RequestInit = {},
      ) =>
        fetch(`${base}${path}`, {
          ...init,
          headers: {
            Cookie: identityCookie,
            'x-csrf-token': identityCsrf,
            'content-type': 'application/json',
            ...init.headers,
          },
        });
      const request = (path: string, init: RequestInit = {}) =>
        requestAs(path, cookie, csrfToken, init);
      const jobGet = async (
        conversationId: string,
        jobId: string,
      ): Promise<Job> => {
        const response = await request(
          `/conversations/${conversationId}/jobs/${jobId}`,
        );
        expect(response.status).toBe(200);
        return ((await response.json()) as { job: Job }).job;
      };
      const start = async (
        conversationId: string,
        modelId: string,
        key = randomUUID(),
      ) => {
        const response = await request(
          `/conversations/${conversationId}/jobs`,
          {
            method: 'POST',
            headers: { 'idempotency-key': key },
            body: JSON.stringify({
              settingsRevision: '1',
              content: 'question',
              providerModelId: modelId,
              parameters: { maxOutputTokens: 64 },
            }),
          },
        );
        return {
          status: response.status,
          body: (await response.json()) as {
            job?: Job;
            error?: { code: string };
          },
        };
      };
      const createConversation = async (modelId: string) => {
        const response = await request('/conversations', {
          method: 'POST',
          body: JSON.stringify({
            defaultProviderModelId: modelId,
            requestTraceLimit: 0,
          }),
        });
        expect(response.status).toBe(201);
        return ((await response.json()) as { id: string }).id;
      };
      const stopApi = async () => {
        if (!api?.pid) return;
        const child = api;
        api = undefined;
        if (child.exitCode === null) {
          child.kill('SIGKILL');
          await Promise.race([
            new Promise<void>((resolve) => child.once('exit', () => resolve())),
            delay(5_000),
          ]);
        }
      };
      const launchApi = async (mockPort: number) => {
        apiOutput = '';
        api = spawn(
          process.execPath,
          ['--import', pathToFileURL(shimFile).href, 'dist/main.js'],
          {
            cwd: resolve(process.cwd()),
            windowsHide: true,
            env: {
              ...process.env,
              API_PORT: String(apiPort),
              APICHAT_CONFIG_FILE: configFile,
              MODELNARU_MOCK_PROVIDER_URL: `http://127.0.0.1:${mockPort}`,
            },
            stdio: ['ignore', 'pipe', 'pipe'],
          },
        );
        api.stdout?.on('data', (chunk: Buffer) => {
          apiOutput += chunk.toString();
        });
        api.stderr?.on('data', (chunk: Buffer) => {
          apiOutput += chunk.toString();
        });
        await until(
          async () => {
            if (api?.exitCode !== null)
              throw new Error(`API exited: ${apiOutput.slice(-3000)}`);
            return fetch(`${base}/health/ready`)
              .then((response) => response.status)
              .catch(() => 0);
          },
          (status) => status === 200,
          20_000,
        );
      };
      try {
        await writeFile(dbFile, databaseUrl!, { mode: 0o600 });
        bootstrap = await createDatabaseClient({
          paths: { databaseUrlFile: dbFile },
        } as LoadedConfig);
        await bootstrap.unsafe(`CREATE SCHEMA "${schema}"`);
        parsed.searchParams.set('options', `-csearch_path=${schema},public`);
        await writeFile(dbFile, parsed.toString(), { mode: 0o600 });
        sql = await createDatabaseClient({
          paths: { databaseUrlFile: dbFile },
        } as LoadedConfig);
        for (const migration of await loadMigrationPlan(
          resolve(process.cwd(), '../../packages/database/migrations'),
        ))
          await sql.begin(async (tx) => {
            await tx.unsafe(migration.sql);
          });
        await writeFile(keyFile, masterKey.toString('base64url'), {
          mode: 0o600,
        });
        const example = await readFile(
          resolve(process.cwd(), '../../config.example.yaml'),
          'utf8',
        );
        await writeFile(
          configFile,
          example
            .replace('chat.example.com', '127.0.0.1')
            .replace('chat.example.com', '127.0.0.1')
            .replace(
              'maximumGlobalAiGenerations: 3',
              'maximumGlobalAiGenerations: 1',
            )
            .replace(
              'urlFile: ./secrets/database_url',
              'urlFile: ./database-url',
            )
            .replace(
              'masterEncryptionKeyFile: ./secrets/provider_master_key',
              'masterEncryptionKeyFile: ./provider-key',
            ),
        );
        await writeFile(
          shimFile,
          `const original = globalThis.fetch; globalThis.fetch = (input, init) => { const url = String(input); if (url.startsWith('https://api.openai.com/') || url.startsWith('https://generativelanguage.googleapis.com/')) return original(process.env.MODELNARU_MOCK_PROVIDER_URL, init); throw new Error('Unexpected outbound fetch: ' + url); };`,
        );
        mock = createServer((_req, res) => {
          let body = '';
          _req.setEncoding('utf8');
          _req.on('data', (chunk: string) => {
            body += chunk;
          });
          _req.on('end', () => {
            providerBodies.push(
              JSON.parse(body) as {
                messages: Array<{ role: string; content: string }>;
              },
            );
          });
          calls++;
          res.writeHead(200, { 'content-type': 'text/event-stream' });
          res.flushHeaders();
          pending.push(res);
        });
        const mockPort = await listen(mock);
        const userId = randomUUID();
        const sessionId = randomUUID();
        const otherUserId = randomUUID();
        const otherSessionToken = randomBytes(32).toString('base64url');
        const otherCsrfToken = randomBytes(32).toString('base64url');
        const otherCookie = `modelnaru_session=${otherSessionToken}; modelnaru_csrf=${otherCsrfToken}`;
        const connectionId = randomUUID();
        const modelId = randomUUID();
        const encrypted = encryptProviderSecret(masterKey, 'fixture-only');
        await sql`INSERT INTO users (id, username, username_normalized, password_hash) VALUES (${userId}, 'n06http', 'n06http', '$argon2id$fixture')`;
        await sql`INSERT INTO sessions (id, principal_type, user_id, account_key, token_hash, csrf_token_hash, credential_fingerprint, idle_expires_at, absolute_expires_at)
        VALUES (${sessionId}, 'user', ${userId}, ${`user:${userId}`}, ${sha(sessionToken)}, ${sha(csrfToken)}, ${sha(`modelnaru:user-credential:v1\0${userId}\0${1}`)}, now() + interval '1 hour', now() + interval '1 day')`;
        await sql`INSERT INTO users (id, username, username_normalized, password_hash) VALUES (${otherUserId}, 'n06httpother', 'n06httpother', '$argon2id$fixture')`;
        await sql`INSERT INTO sessions (principal_type, user_id, account_key, token_hash, csrf_token_hash, credential_fingerprint, idle_expires_at, absolute_expires_at)
        VALUES ('user', ${otherUserId}, ${`user:${otherUserId}`}, ${sha(otherSessionToken)}, ${sha(otherCsrfToken)}, ${sha(`modelnaru:user-credential:v1\0${otherUserId}\0${1}`)}, now() + interval '1 hour', now() + interval '1 day')`;
        await sql`INSERT INTO provider_connections (id, template_id, name, base_url, credential_ciphertext, credential_nonce, credential_auth_tag)
        VALUES (${connectionId}, 'openai', 'N06 HTTP fixture', 'https://api.openai.com/v1', ${encrypted.ciphertext}, ${encrypted.nonce}, ${encrypted.authTag})`;
        await sql`INSERT INTO provider_models (id, provider_connection_id, model_id, is_enabled) VALUES (${modelId}, ${connectionId}, 'fixture', true)`;
        await sql`INSERT INTO user_model_permissions (user_id, provider_model_id) VALUES (${userId}, ${modelId})`;
        await sql`INSERT INTO user_model_permissions (user_id, provider_model_id) VALUES (${otherUserId}, ${modelId})`;
        await launchApi(mockPort);

        const modelB = randomUUID();
        await sql`INSERT INTO provider_models(id,provider_connection_id,model_id,is_enabled) VALUES(${modelB},${connectionId},'second-fixture',true)`;
        await sql`INSERT INTO user_model_permissions(user_id,provider_model_id) VALUES(${userId},${modelB})`;
        const conversation = await createConversation(modelId);
        const body = {
          content: 'same question 한글',
          settingsRevision: '1',
          models: [
            {
              providerModelId: modelId,
              parameters: { maxOutputTokens: 64 },
              reasoning: { mode: 'openai-effort', value: 'low' },
            },
            {
              providerModelId: modelB,
              parameters: { maxOutputTokens: 96 },
              reasoning: { mode: 'openai-effort', value: 'high' },
            },
          ],
        };
        const path = `/conversations/${conversation}/comparisons`;
        const options = (
          key = randomUUID(),
          value: unknown = body,
        ): RequestInit => ({
          method: 'POST',
          headers: { 'idempotency-key': key },
          body: JSON.stringify(value),
        });
        const view = async (id = conversation): Promise<ComparisonView> => {
          const response = await request(
            `/conversations/${id}/comparisons/latest`,
          );
          expect(response.status).toBe(200);
          expect(response.headers.get('cache-control')).toBe('no-store');
          return ((await response.json()) as { comparison: ComparisonView })
            .comparison;
        };
        expect((await fetch(`${base}${path}/latest`)).status).toBe(401);
        expect((await requestAs(path, cookie, 'wrong', options())).status).toBe(
          403,
        );
        expect(
          (await requestAs(path, otherCookie, otherCsrfToken, options()))
            .status,
        ).toBeGreaterThanOrEqual(400);
        expect(
          (
            await request(
              path,
              options(randomUUID(), {
                ...body,
                models: [body.models[0], body.models[0]],
              }),
            )
          ).status,
        ).toBe(400);
        const imageAttachment = randomUUID(),
          textAttachment = randomUUID();
        await sql`INSERT INTO attachments(id,conversation_id,original_name,media_type,file_kind,byte_size,storage_key,image_width,image_height,status,expires_at) VALUES(${imageAttachment},${conversation},'fixture.png','image/png','image',10,${`aa/${imageAttachment}`},1,1,'ready',now()+interval '1 day')`;
        const imageRejected = await request(
          path,
          options(randomUUID(), { ...body, attachmentIds: [imageAttachment] }),
        );
        expect(imageRejected.status).toBe(400);
        expect(
          ((await imageRejected.json()) as { error: { code: string } }).error
            .code,
        ).toBe('CHAT_IMAGE_MODEL_UNSUPPORTED');
        expect(calls).toBe(0);
        expect(
          (
            await sql`SELECT message_id,in_use_job_id FROM attachments WHERE id=${imageAttachment}`
          )[0],
        ).toMatchObject({ message_id: null, in_use_job_id: null });
        await sql`INSERT INTO attachments(id,conversation_id,original_name,media_type,file_kind,byte_size,storage_key,extracted_text,text_encoding,status,expires_at) VALUES(${textAttachment},${conversation},'shared.txt','text/plain','text',10,${`aa/${textAttachment}`},'shared comparison attachment','utf-8','ready',now()+interval '1 day')`;
        await sql`UPDATE users SET daily_request_limit=1 WHERE id=${userId}`;
        expect((await request(path, options())).status).toBe(429);
        expect(calls).toBe(0);
        expect(
          (
            await sql`SELECT count(*)::int AS n FROM messages WHERE conversation_id=${conversation}`
          )[0]?.n,
        ).toBe(0);
        await sql`UPDATE users SET daily_request_limit=NULL WHERE id=${userId}`;
        const key = randomUUID(),
          [a, b] = await Promise.all([
            request(
              path,
              options(key, { ...body, attachmentIds: [textAttachment] }),
            ),
            request(
              path,
              options(key, { ...body, attachmentIds: [textAttachment] }),
            ),
          ]);
        expect([a.status, b.status].sort()).toEqual([200, 202]);
        const first = ((await a.json()) as { comparison: ComparisonView })
          .comparison;
        expect(
          ((await b.json()) as { comparison: ComparisonView }).comparison.id,
        ).toBe(first.id);
        await until(
          () => calls,
          (n) => n === 1,
        );
        expect((await view()).legs.map((l) => l.status)).toEqual([
          'streaming',
          'queued',
        ]);
        expect(
          (
            await sql`SELECT in_use_job_id FROM attachments WHERE id=${textAttachment}`
          )[0]?.in_use_job_id,
        ).toBe(first.legs[1]?.jobId);
        const otherConversation = await createConversation(modelId);
        expect((await start(otherConversation, modelId)).body.error?.code).toBe(
          'CHAT_PRINCIPAL_BUSY',
        );
        expect(
          (
            await request(`/conversations/${conversation}`, {
              method: 'PATCH',
              body: JSON.stringify({
                settingsRevision: '1',
                systemPrompt: 'must not change',
              }),
            })
          ).status,
        ).toBe(409);
        expect(
          (await request(`/conversations/${conversation}/export`)).status,
        ).toBe(409);
        pending
          .at(-1)!
          .end(
            'data: {"choices":[{"delta":{"content":"answer A","annotations":[{"type":"url_citation","url_citation":{"url":"https://example.test/a","title":"A source"}}]},"finish_reason":"stop"}]}\n\ndata: [DONE]\n\n',
          );
        await until(
          () => calls,
          (n) => n === 2,
        );
        await until(
          () => providerBodies.length,
          (n) => n === 2,
        );
        expect(
          providerBodies.slice(0, 2).map((b) => b.reasoning_effort),
        ).toEqual(['low', 'high']);
        expect(providerBodies[0]?.messages).toEqual(
          providerBodies[1]?.messages,
        );
        expect(JSON.stringify(providerBodies[1]?.messages)).toContain(
          'shared comparison attachment',
        );
        expect(providerBodies[1]?.messages.map((m) => m.content)).not.toContain(
          'answer A',
        );
        pending
          .at(-1)!
          .end(
            'data: {"choices":[{"delta":{"content":"answer B"},"finish_reason":"stop"}]}\n\ndata: [DONE]\n\n',
          );
        const completed = await until(
          () => view(),
          (v) => v.legs.every((l) => l.status === 'completed'),
        );
        expect(completed.legs[0]?.citations.sources[0]?.url).toBe(
          'https://example.test/a',
        );
        expect(completed.legs[1]?.citations.sources).toEqual([]);
        expect(
          (
            await sql`SELECT in_use_job_id,extracted_text FROM attachments WHERE id=${textAttachment}`
          )[0],
        ).toMatchObject({
          in_use_job_id: null,
          extracted_text: 'shared comparison attachment',
        });

        expect(
          (await jobGet(conversation, completed.legs[0]!.jobId!)).citations,
        ).toEqual(completed.legs[0]?.citations);
        expect((await start(conversation, modelId)).body.error?.code).toBe(
          'CHAT_COMPARISON_SELECTION_REQUIRED',
        );
        const selected = await request(`${path}/${first.id}/choose`, {
          method: 'POST',
          body: JSON.stringify({
            messageId: completed.legs[1]!.messageId,
            settingsRevision: '1',
          }),
        });
        expect(selected.status).toBe(200);
        expect((await view()).chosenMessageId).toBe(
          completed.legs[1]!.messageId,
        );
        const detail = await request(`/conversations/${conversation}`);
        const chosen = (await detail.json()) as {
          messages: { content: string }[];
          defaultProviderModelId: string;
          generationParameters: unknown;
        };
        expect(chosen.messages.map((m) => m.content)).toEqual([
          'same question 한글',
          'answer B',
        ]);
        expect(chosen.defaultProviderModelId).toBe(modelId);
        const exported = await request(
          `/conversations/${conversation}/export?format=json`,
        );
        expect(
          (
            (await exported.json()) as { messages: { content: string }[] }
          ).messages.map((m) => m.content),
        ).toEqual(['same question 한글', 'answer B']);
        expect(
          (await requestAs(`${path}/${first.id}`, otherCookie, otherCsrfToken))
            .status,
        ).toBe(404);
        // An incomplete first call stops the queued call and refunds its reservation.
        const failConversation = await createConversation(modelId),
          beforeFail = calls;
        const failedStart = await request(
          `/conversations/${failConversation}/comparisons`,
          options(),
        );
        expect(failedStart.status).toBe(202);
        await until(
          () => calls,
          (n) => n === beforeFail + 1,
        );
        pending.at(-1)!.end('data: {"error":{"message":"fixture"}}\n\n');
        const failed = await until(
          () => view(failConversation),
          (v) =>
            v.legs.every(
              (l) => !['queued', 'pending', 'streaming'].includes(l.status),
            ),
        );
        expect(failed.legs.map((l) => l.status)).toEqual([
          'failed',
          'cancelled',
        ]);
        expect(calls).toBe(beforeFail + 1);
        expect(
          (
            await sql`SELECT state FROM chat_quota_reservations WHERE job_id=${failed.legs[1]!.jobId}`
          )[0]?.state,
        ).toBe('released');
        // A successful first answer survives a failed second call.
        const secondFailureConversation = await createConversation(modelId),
          beforeSecondFailure = calls;
        expect(
          (
            await request(
              `/conversations/${secondFailureConversation}/comparisons`,
              options(),
            )
          ).status,
        ).toBe(202);
        await until(
          () => calls,
          (n) => n === beforeSecondFailure + 1,
        );
        pending
          .at(-1)!
          .end(
            'data: {"choices":[{"delta":{"content":"successful A"},"finish_reason":"stop"}]}\n\ndata: [DONE]\n\n',
          );
        await until(
          () => calls,
          (n) => n === beforeSecondFailure + 2,
        );
        pending
          .at(-1)!
          .end('data: {"error":{"message":"second fixture failure"}}\n\n');
        const secondFailed = await until(
          () => view(secondFailureConversation),
          (v) => v.legs[1]?.status === 'failed',
        );
        expect(secondFailed.legs[0]?.content).toBe('successful A');
        expect(secondFailed.legs[0]?.status).toBe('completed');
        expect(secondFailed.legs[1]?.durationMs).toBeGreaterThan(0);
        // Revoking the initiating session between calls prevents the queued call.
        const sessionConversation = await createConversation(modelId),
          beforeSession = calls;
        expect(
          (
            await request(
              `/conversations/${sessionConversation}/comparisons`,
              options(),
            )
          ).status,
        ).toBe(202);
        await until(
          () => calls,
          (n) => n === beforeSession + 1,
        );
        await sql`UPDATE sessions SET revoked_at=now() WHERE id=${sessionId}`;
        pending
          .at(-1)!
          .end(
            'data: {"choices":[{"delta":{"content":"before session expiration"},"finish_reason":"stop"}]}\n\ndata: [DONE]\n\n',
          );
        const sessionJobs = await until(
          () =>
            sql!<
              { status: string; quota_state: string }[]
            >`SELECT status,quota_state FROM chat_jobs WHERE conversation_id=${sessionConversation} ORDER BY comparison_index`,
          (rows) =>
            rows.length === 2 &&
            rows.every((r) =>
              ['completed', 'failed', 'cancelled'].includes(r.status),
            ),
        );
        expect(sessionJobs[1]?.status).toBe('cancelled');
        expect(sessionJobs[1]?.quota_state).toBe('released');
        expect(calls).toBe(beforeSession + 1);
        await sql`UPDATE sessions SET revoked_at=NULL WHERE id=${sessionId}`;
        // Cancellation while B is running preserves A.
        const cancelConversation = await createConversation(modelId),
          beforeCancel = calls;
        expect(
          (
            await request(
              `/conversations/${cancelConversation}/comparisons`,
              options(),
            )
          ).status,
        ).toBe(202);
        await until(
          () => calls,
          (n) => n === beforeCancel + 1,
        );
        pending
          .at(-1)!
          .end(
            'data: {"choices":[{"delta":{"content":"retained first"},"finish_reason":"stop"}]}\n\ndata: [DONE]\n\n',
          );
        await until(
          () => calls,
          (n) => n === beforeCancel + 2,
        );
        const cancelling = await view(cancelConversation);
        expect(
          (
            await request(
              `/conversations/${cancelConversation}/comparisons/${cancelling.id}/cancel`,
              { method: 'POST' },
            )
          ).status,
        ).toBe(204);
        const cancelled = await until(
          () => view(cancelConversation),
          (v) => v.legs[1]?.status === 'cancelled',
        );
        expect(cancelled.legs[0]?.status).toBe('completed');
        expect(cancelled.legs[0]?.content).toBe('retained first');
        // Process death must not run the queued request on startup.
        const restartConversation = await createConversation(modelId),
          beforeRestart = calls;
        expect(
          (
            await request(
              `/conversations/${restartConversation}/comparisons`,
              options(),
            )
          ).status,
        ).toBe(202);
        await until(
          () => calls,
          (n) => n === beforeRestart + 1,
        );
        await stopApi();
        await launchApi(mockPort);
        const restarted = await view(restartConversation);
        expect(restarted.legs.map((l) => l.status)).toEqual([
          'failed',
          'failed',
        ]);
        expect(calls).toBe(beforeRestart + 1);
        expect(
          (
            await sql`SELECT state FROM chat_quota_reservations WHERE job_id=${restarted.legs[1]!.jobId}`
          )[0]?.state,
        ).toBe('released');
        // Mixed protocols share the same canonical question and runtime system prompt.
        const googleConnection = randomUUID(),
          googleModel = randomUUID();
        await sql`INSERT INTO provider_connections(id,template_id,name,base_url,credential_ciphertext,credential_nonce,credential_auth_tag) VALUES(${googleConnection},'google','Gemini fixture','https://generativelanguage.googleapis.com',${encrypted.ciphertext},${encrypted.nonce},${encrypted.authTag})`;
        await sql`INSERT INTO provider_models(id,provider_connection_id,model_id,is_enabled,context_window) VALUES(${googleModel},${googleConnection},'gemini-fixture',true,8192)`;
        await sql`INSERT INTO user_model_permissions(user_id,provider_model_id) VALUES(${userId},${googleModel})`;
        const mixedConversation = await createConversation(modelId),
          beforeMixed = calls;
        const mixed = await request(
          `/conversations/${mixedConversation}/comparisons`,
          options(randomUUID(), {
            ...body,
            models: [
              body.models[0],
              {
                providerModelId: googleModel,
                parameters: { maxOutputTokens: 64 },
              },
            ],
          }),
        );
        expect(mixed.status).toBe(202);
        await until(
          () => calls,
          (n) => n === beforeMixed + 1,
        );
        pending
          .at(-1)!
          .end(
            'data: {"choices":[{"delta":{"content":"OpenAI result"},"finish_reason":"stop"}]}\n\ndata: [DONE]\n\n',
          );
        await until(
          () => calls,
          (n) => n === beforeMixed + 2,
        );
        await until(
          () => providerBodies.length,
          (n) => n === calls,
        );
        const googleBody = providerBodies.at(-1) as unknown as {
          contents: { parts: { text: string }[] }[];
          systemInstruction: { parts: { text: string }[] };
        };
        expect(googleBody.contents.map((c) => c.parts[0]?.text)).toEqual([
          'same question 한글',
        ]);
        expect(googleBody.systemInstruction.parts[0]?.text).toBe(
          providerBodies.at(-2)?.messages.find((m) => m.role === 'system')
            ?.content,
        );
        pending
          .at(-1)!
          .end(
            'data: {"candidates":[{"content":{"parts":[{"text":"Gemini result"}]},"finishReason":"STOP"}]}\n\n',
          );
        const mixedResult = await until(
          () => view(mixedConversation),
          (v) => v.legs.every((l) => l.status === 'completed'),
        );
        expect(mixedResult.legs.map((l) => l.content)).toEqual([
          'OpenAI result',
          'Gemini result',
        ]);
        expect(mixedResult.inputTokenLimit).toBeLessThan(8192);
      } finally {
        await stopApi();
        for (const response of pending) response.destroy();
        if (mock)
          await new Promise<void>((resolve) => mock!.close(() => resolve()));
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
