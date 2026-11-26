// Run only through deploy-r4.py after its backup, migration and preservation checks.
// Uses a temporary user and local mock Provider; never sends a paid Provider request.
import assert from 'node:assert/strict';
import { randomBytes, randomUUID } from 'node:crypto';
import { createServer } from 'node:http';
import https from 'node:https';
import { createRequire } from 'node:module';
import { networkInterfaces } from 'node:os';
import { setTimeout as delay } from 'node:timers/promises';
import { loadConfig } from '/workspace/packages/config/dist/index.js';
import { createDatabaseClient } from '/workspace/packages/database/dist/index.js';

const require = createRequire('/workspace/apps/api/package.json');
const { hash } = require('@node-rs/argon2');
const domain = 'chat.mihoservice.xyz';
const sql = await createDatabaseClient(await loadConfig());
const user = randomUUID(), provider = randomUUID();
const models = [randomUUID(), randomUUID()];
const username = 'r4_smoke_' + randomBytes(8).toString('hex');
const password = randomBytes(32).toString('base64url');
const marker = 'r4check' + randomBytes(8).toString('hex');
const modelNames = ['r4-smoke-a', 'r4-smoke-b'];
const bodies = [];
let cookies = '', csrf = '', phase = 'setup', conversation;
let passed = false, fixtureRemoved = false;
const mock = createServer(async (req, res) => {
  try {
    let input = '';
    for await (const chunk of req) input += chunk;
    const body = JSON.parse(input);
    assert.equal(req.url, '/v1/chat/completions');
    assert(modelNames.includes(body.model));
    bodies.push(body);
    res.writeHead(200, { 'content-type': 'text/event-stream' });
    res.write('data: ' + JSON.stringify({ choices: [{ index: 0, delta: {
      content: `${body.model} verification answer`,
      annotations: [{ type: 'url_citation', url_citation: { url: 'https://example.invalid/source', title: 'Fixture source' } }],
    }, finish_reason: null }] }) + '\n\n');
    res.end('data: ' + JSON.stringify({ choices: [{ index: 0, delta: {}, finish_reason: 'stop' }], usage: { prompt_tokens: 20, completion_tokens: 8 } }) + '\n\ndata: [DONE]\n\n');
  } catch {
    res.writeHead(400); res.end();
  }
});

async function request(path, { method = 'GET', body, key, anonymous = false } = {}) {
  return new Promise((resolve, reject) => {
    const encoded = body === undefined ? undefined : JSON.stringify(body);
    const req = https.request({
      hostname: process.env.MODELNARU_SMOKE_TLS_HOST, servername: domain, port: 443,
      path: '/api' + path, method, timeout: 15_000,
      headers: { Host: domain, 'content-type': 'application/json',
        ...(encoded === undefined ? {} : { 'content-length': Buffer.byteLength(encoded) }),
        ...(anonymous ? {} : { Cookie: cookies, 'x-csrf-token': csrf }),
        ...(key ? { 'idempotency-key': key } : {}),
      },
    }, (res) => {
      let text = '';
      res.on('data', (chunk) => { text += chunk; if (text.length > 2_000_000) req.destroy(); });
      res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, text,
        json: () => JSON.parse(text),
      }));
    });
    req.on('timeout', () => req.destroy(new Error('Request timeout')));
    req.on('error', reject);
    req.end(encoded);
  });
}
function ok(response, status = 200) {
  if (response.status !== status) {
    let code;
    try { code = response.json().error?.code; } catch { /* non-JSON error */ }
    throw new Error(`HTTP ${response.status}; expected ${status}; ${code ?? 'no application code'}`);
  }
  return response.text ? response.json() : undefined;
}
async function detail() { return ok(await request(`/conversations/${conversation}`)); }
async function revision() { return (await detail()).settingsRevision; }
async function jobDone(id) {
  for (let i = 0; i < 120; i++) {
    const job = ok(await request(`/conversations/${conversation}/jobs/${id}`)).job;
    if (['completed', 'failed', 'cancelled'].includes(job.status)) {
      assert.equal(job.status, 'completed', `Generation failed: ${job.errorCode}`);
      return job;
    }
    await delay(250);
  }
  throw new Error('Job timeout');
}
try {
  assert(process.env.MODELNARU_SMOKE_TLS_HOST);
  await new Promise((resolve, reject) => mock.listen(9090, '0.0.0.0', resolve).once('error', reject));
  const address = Object.values(networkInterfaces()).flat().find((v) => v.family === 'IPv4' && !v.internal)?.address;
  assert(address);
  await sql`INSERT INTO users(id,username,username_normalized,password_hash) VALUES(${user},${username},${username},${await hash(password)})`;
  await sql`INSERT INTO provider_connections(id,template_id,name,base_url,kind,protocol,auth_mode,destination_kind,approved_local_ip,approved_local_port)
    VALUES(${provider},'custom-openai',${username},${`http://${address}:9090/v1`},'custom','openai-chat-completions','none','local',${address},9090)`;
  for (let i = 0; i < models.length; i++) {
    await sql`INSERT INTO provider_models(id,provider_connection_id,model_id,source,is_enabled,context_window,max_output_tokens)
      VALUES(${models[i]},${provider},${modelNames[i]},'manual',true,8192,256)`;
    await sql`INSERT INTO user_model_permissions(user_id,provider_model_id) VALUES(${user},${models[i]})`;
  }
  phase = 'login';
  assert.equal((await request('/conversations', { anonymous: true })).status, 401);
  const login = await request('/auth/login', { method: 'POST', body: { username, password }, anonymous: true });
  ok(login);
  const setCookies = login.headers['set-cookie'];
  assert(Array.isArray(setCookies) && setCookies.length >= 2);
  cookies = setCookies.map((s) => s.split(';')[0]).join('; ');
  csrf = setCookies.find((s) => s.startsWith('modelnaru_csrf=')).split(';')[0].slice('modelnaru_csrf='.length);
  assert(setCookies.every((s) => s.includes('Secure')));
  phase = 'conversation';
  conversation = ok(await request('/conversations', { method: 'POST', body: {
    title: marker, defaultProviderModelId: models[0], contextTokenLimit: 4096,
    requestTraceLimit: 0, imageTokenEstimate: 4096,
  } }), 201).id;
  phase = 'generation';
  const first = ok(await request(`/conversations/${conversation}/jobs`, { method: 'POST', key: randomUUID(), body: {
    settingsRevision: await revision(), content: marker, providerModelId: models[0], parameters: { maxOutputTokens: 64 },
  } }), 202).job;
  const completed = await jobDone(first.id);
  assert.equal(completed.citations.sources[0]?.url, 'https://example.invalid/source');
  phase = 'comparison';
  const comparison = ok(await request(`/conversations/${conversation}/comparisons`, { method: 'POST', key: randomUUID(), body: {
    settingsRevision: await revision(), content: marker + ' compare',
    models: models.map((id) => ({ providerModelId: id, parameters: { maxOutputTokens: 64 } })),
  } }), 202).comparison;
  let result;
  for (let i = 0; i < 120; i++) {
    result = ok(await request(`/conversations/${conversation}/comparisons/${comparison.id}`)).comparison;
    if (result.legs.every((leg) => ['completed', 'failed', 'cancelled'].includes(leg.status))) break;
    await delay(250);
  }
  assert(result.legs.every((leg) => leg.status === 'completed'));
  assert.deepEqual(bodies[1].messages, bodies[2].messages);
  ok(await request(`/conversations/${conversation}/comparisons/${comparison.id}/choose`, { method: 'POST', body: {
    settingsRevision: await revision(), messageId: result.legs[1].messageId,
  } }));
  assert.equal((await detail()).defaultProviderModelId, models[0]);
  phase = 'search/export';
  const search = ok(await request(`/chat-search?query=${marker}`));
  assert(JSON.stringify(search).includes(conversation));
  const exported = ok(await request(`/conversations/${conversation}/export?format=json`));
  assert.equal(exported.messages.length, 4);
  assert.equal(exported.messages[3].content, 'r4-smoke-b verification answer');
  const markdown = await request(`/conversations/${conversation}/export?format=markdown`);
  assert.equal(markdown.status, 200); assert(markdown.text.includes(marker));
  phase = 'edit/delete';
  const edited = ok(await request(`/conversations/${conversation}/messages/${first.userMessageId}/edit-jobs`, { method: 'POST', key: randomUUID(), body: {
    settingsRevision: await revision(), content: marker + ' edited', providerModelId: models[0], parameters: { maxOutputTokens: 64 },
  } }), 202).job;
  await jobDone(edited.id);
  assert.equal((await detail()).messages.length, 2);
  ok(await request(`/conversations/${conversation}/messages/${edited.userMessageId}`, { method: 'DELETE', body: { settingsRevision: await revision() } }), 204);
  assert.equal((await detail()).messages.length, 0);
  assert.equal(bodies.length, 4);
  passed = true;
} catch (error) {
  // Error text excludes credentials, application content and database parameters.
  process.stderr.write(`R4 smoke failed during ${phase}: ${error instanceof assert.AssertionError ? 'assertion failed' : error instanceof Error && error.message.startsWith('HTTP ') ? error.message : 'inspect fixture or transport'}\n`);
  process.exitCode = 1;
} finally {
  // Remove only UUIDs generated by this run. Production logs retain an audit trail.
  if (conversation) {
    const active = await sql`SELECT id FROM chat_jobs WHERE conversation_id=${conversation} AND status IN ('queued','pending','streaming')`;
    for (const job of active) await request(`/conversations/${conversation}/jobs/${job.id}/cancel`, { method: 'POST' }).catch(() => {});
    if (active.length) await delay(2000);
  }
  await sql.begin(async (tx) => {
    await tx`DELETE FROM usage_events WHERE principal_id=${user} AND principal_type='user'`;
    await tx`DELETE FROM daily_usage_counters WHERE subject_id=${user}`;
    await tx`DELETE FROM users WHERE id=${user}`;
    await tx`DELETE FROM provider_connections WHERE id=${provider}`;
  });
  const [left] = await sql`SELECT (SELECT count(*) FROM users WHERE id=${user})+(SELECT count(*) FROM provider_connections WHERE id=${provider}) AS count`;
  fixtureRemoved = Number(left.count) === 0;
  mock.closeAllConnections();
  await new Promise((resolve) => mock.close(resolve));
  await sql.end({ timeout: 5 });
}
console.log(JSON.stringify({ passed, fixtureRemoved, login: passed, generation: passed, comparison: passed, editDelete: passed, searchExport: passed, citations: passed, mockCalls: bodies.length, paidCalls: 0 }));
