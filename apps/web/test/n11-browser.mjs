import { installDesignAudit } from './design-system-audit.mjs';
// Run from the repository root with MODELNARU_BROWSER_MODULE pointing to an
// existing playwright/index.mjs. API calls always use loopback fixtures.
// MODELNARU_WEB_ORIGIN optionally reads the deployed Web through HTTPS.
import assert from 'node:assert/strict';
import { contextBudget } from '../../api/src/context-budget.ts';
import { createServer, request as httpRequest } from 'node:http';
import { spawn } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const { chromium } = await import(
  pathToFileURL(process.env.MODELNARU_BROWSER_MODULE).href
);
const root = resolve(import.meta.dirname, '../../..');
const deployedOrigin = process.env.MODELNARU_WEB_ORIGIN;
assert(!deployedOrigin || deployedOrigin === 'https://chat.mihoservice.xyz');
const output = resolve(
  root,
  deployedOrigin ? 'tmp/ui-feedback/n11-deployed' : 'tmp/ui-feedback/n11',
);
await mkdir(output, { recursive: true });
const listen = (server) =>
  new Promise((done) =>
    server.listen(0, '127.0.0.1', () => done(server.address().port)),
  );
const spare = createServer();
const nextPort = await listen(spare);
await new Promise((done) => spare.close(done));
const next = deployedOrigin
  ? null
  : spawn(
      process.execPath,
      [
        resolve(root, 'apps/web/node_modules/next/dist/bin/next'),
        'start',
        '--hostname',
        '127.0.0.1',
        '--port',
        String(nextPort),
      ],
      {
        cwd: resolve(root, 'apps/web'),
        windowsHide: true,
        stdio: ['ignore', 'pipe', 'pipe'],
      },
    );
let serverLog = '';
next?.stdout.on('data', (part) => {
  serverLog += part;
});
next?.stderr.on('data', (part) => {
  serverLog += part;
});
const now = new Date().toISOString();
let principal = null,
  guestEnabled = true,
  loginFail = false,
  titleFail = false,
  providerFail = false;
let sessionGate = null;
let loginLimited = false;
let adminChallenge = false;
let modelSaveFail = false;
let providerMutationBusy = false;
const providerEdits = [];
let title = { providerModelId: null, version: '1' };
const model = {
  id: '11111111-1111-4111-8111-111111111111',
  modelId: 'fixture-model',
  displayName: '시험 모델',
  isEnabled: true,
  isAvailable: true,
  supportsImageInput: false,
  imageTokenEstimate: null,
  supportsWebSearch: false,
  contextWindow: 8192,
  maxOutputTokens: 1024,
};
model.reasoningConfig = {
  mode: 'openai-effort',
  options: ['low', 'high'],
  tokenParameter: 'max_completion_tokens',
  allowSampling: false,
};
const storedReasoning = structuredClone(model.reasoningConfig);
const connections = [
  {
    id: '22222222-2222-4222-8222-222222222222',
    kind: 'custom',
    authMode: 'none',
    destinationKind: 'local',
    name: '로컬 시험 연결',
    templateId: 'custom-openai',
    status: 'ready',
    isEnabled: true,
    credentialHint: null,
    models: [model],
    diagnostics: {},
  },
];
const summary = {
  models: [
    {
      ...model,
      connectionName: '시험 연결',
      templateId: 'custom-openai',
      parameterPolicy: {
        fields: [
          { key: 'maxOutputTokens', type: 'number', minimum: 1, maximum: 4096 },
        ],
      },
    },
  ],
  settings: {
    maxOutputTokens: 1024,
    prompt: '요약하세요',
    promptVersion: 1,
    providerModelId: null,
    providerParameters: {},
    temperature: null,
    topP: null,
    updatedAt: now,
  },
};
const fileSettings = {
  retentionDays: 30,
  storedBytes: 128,
  storedFileCount: 1,
  queuedFileCount: 0,
  lastCleanupAt: null,
  lastCleanupDeletedCount: 0,
  lastCleanupExpiredCount: 0,
  lastCleanupFailedCount: 0,
  lastCleanupGuestCount: 0,
  updatedAt: now,
};
const metric = {
  cancelledRequests: 1,
  completedRequests: 2,
  failedRequests: 1,
  inputTokens: 100,
  outputTokens: 50,
  totalTokens: 150,
  requestCount: 4,
};
const log = {
  id: 'log1',
  action: 'provider.custom_updated',
  actorLabel: '관리자',
  actorType: 'admin',
  category: 'audit',
  durationMs: null,
  errorCode: null,
  level: 'info',
  metadata: { apiKey: '[REDACTED]' },
  modelId: null,
  occurredAt: now,
  providerTemplateId: 'custom-openai',
  status: 'completed',
  targetType: 'provider_connection',
  source: 'audit',
};
const guest = {
  absoluteTimeoutHours: 24,
  accessCodeConfigured: true,
  activeSessionCount: 1,
  fileUploadEnabled: true,
  globalDailyRequestLimit: 100,
  idleTimeoutMinutes: 30,
  isEnabled: true,
  maximumActiveSessions: 5,
  permissions: [],
  resetTimezone: 'UTC',
  requestTraceEnabled: false,
  sessionDailyRequestLimit: 10,
};
const fixtureUser = {
  id: 'u1',
  username: 'member',
  displayName: '시험 사용자',
  isEnabled: true,
  credentialVersion: 1,
  createdAt: now,
  updatedAt: now,
};
const requests = [],
  errors = [],
  external = [],
  shots = [];
const json = (res, value, status = 200) => {
  res.writeHead(status, {
    'Content-Type': 'application/json',
    'Cache-Control': 'no-store',
  });
  res.end(JSON.stringify(value));
};
const fail = (res, status = 403) =>
  json(
    res,
    {
      error: {
        code: 'FIXTURE_DENIED',
        message: 'NEVER_RENDER_RAW_UPSTREAM_SECRET',
      },
    },
    status,
  );
const gateway = createServer(async (req, res) => {
  const url = new URL(req.url, 'http://fixture');
  const path = url.pathname;
  if (!path.startsWith('/api/')) {
    if (deployedOrigin) return fail(res, 404);
    const upstream = httpRequest(
      {
        hostname: '127.0.0.1',
        port: nextPort,
        path: req.url,
        method: req.method,
        headers: { ...req.headers, host: `127.0.0.1:${nextPort}` },
      },
      (r) => {
        res.writeHead(r.statusCode, r.headers);
        r.pipe(res);
      },
    );
    upstream.on('error', () => {
      if (res.destroyed || res.writableEnded) return;
      if (res.headersSent) {
        res.destroy();
        return;
      }
      res.writeHead(502);
      res.end();
    });
    req.pipe(upstream);
    return;
  }
  let raw = '';
  for await (const part of req) raw += part;
  const body = raw ? JSON.parse(raw) : {};
  // Only retain metadata, never login/key payloads in artifacts.
  requests.push({ path, method: req.method });
  if (path === '/api/auth/session') {
    if (sessionGate) await sessionGate;
    return principal ? json(res, { principal }) : fail(res, 401);
  }
  if (path === '/api/auth/guest/status')
    return json(res, { enabled: guestEnabled });
  if (path === '/api/auth/admin-login') {
    adminChallenge = false;
    assert.equal(Object.hasOwn(body, 'totp'), false);
    if (loginLimited) return fail(res, 429);
    if (
      loginFail ||
      body.username !== 'administrator' ||
      body.password !== 'fixture-password'
    )
      return fail(res, 401);
    adminChallenge = true;
    res.setHeader(
      'Set-Cookie',
      'modelnaru_admin_challenge=fixture-pending; HttpOnly; SameSite=Strict; Path=/api/auth/admin-login',
    );
    return json(res, {
      nextStep: 'totp',
      expiresAt: new Date(Date.now() + 300_000).toISOString(),
    });
  }
  if (path === '/api/auth/admin-login/cancel') {
    adminChallenge = false;
    res.setHeader(
      'Set-Cookie',
      'modelnaru_admin_challenge=; HttpOnly; SameSite=Strict; Path=/api/auth/admin-login; Max-Age=0',
    );
    res.writeHead(204);
    return res.end();
  }
  if (path === '/api/auth/admin-login/totp') {
    assert.deepEqual(Object.keys(body), ['totp']);
    if (loginLimited) {
      adminChallenge = false;
      return fail(res, 429);
    }
    if (!adminChallenge)
      return json(res, { error: { code: 'AUTH_CHALLENGE_REQUIRED' } }, 401);
    if (body.totp !== '123456') return fail(res, 401);
    adminChallenge = false;
    principal = { type: 'admin', username: 'administrator' };
    return json(res, { principal });
  }
  if (path === '/api/auth/login') {
    if (loginLimited) return fail(res, 429);
    if (loginFail) return fail(res, 401);
    if (body.username === 'administrator' && body.totp !== '123456')
      return fail(res, 401);
    principal =
      body.username === 'administrator'
        ? { type: 'admin', username: 'administrator' }
        : { type: 'user', id: 'u1', username: 'member' };
    return json(res, { principal });
  }
  if (path === '/api/auth/guest/session') {
    if (body.accessCode === 'invalid-code') return fail(res, 401);
    if (body.accessCode === 'limited-code') return fail(res, 429);
    principal = { type: 'guest', id: 'g1' };
    return json(res, { principal });
  }
  if (path === '/api/auth/logout') {
    principal = null;
    return json(res, {});
  }
  if (path.startsWith('/api/admin/') && principal?.type !== 'admin')
    return fail(res);
  if (
    path.startsWith('/api/admin/') &&
    req.method !== 'GET' &&
    req.headers['x-csrf-token'] !== 'fixture-csrf'
  )
    return fail(res);
  if (path === '/api/admin/provider-templates')
    return json(res, {
      templates: [
        {
          id: 'openai',
          name: 'OpenAI fixture',
          canRegister: true,
          authType: 'bearer',
          category: 'featured',
          supportLevel: 'verified',
        },
      ],
    });
  if (path === '/api/admin/provider-connections') {
    if (req.method === 'POST') {
      assert.equal(body.templateId, 'openai');
      assert.equal(body.apiKey, 'fixture-not-a-real-key');
      const added = {
        ...connections[0],
        id: 'builtin-fixture',
        kind: 'builtin',
        name: body.name,
        templateId: body.templateId,
        models: [],
      };
      connections.push(added);
      return json(res, added, 201);
    }
    return providerFail ? fail(res, 503) : json(res, { connections });
  }
  if (path === '/api/admin/provider-connections/custom') {
    assert.equal(body.destinationKind, 'local');
    assert.equal(body.authMode, 'none');
    assert.equal(body.approvedLocalPort, 8080);
    const c = {
      ...connections[0],
      id: '33333333-3333-4333-8333-333333333333',
      name: body.name,
    };
    connections.push(c);
    return json(res, c, 201);
  }
  if (path.endsWith('/models/manual')) {
    assert.ok(body.modelId);
    connections[0].models.push({
      ...model,
      id: '44444444-4444-4444-8444-444444444444',
      modelId: body.modelId,
      displayName: body.displayName ?? null,
      isEnabled: false,
    });
    return json(res, connections[0].models.at(-1));
  }
  if (path.endsWith('/models/sync')) return json(res, connections[0]);
  if (path.endsWith('/test')) {
    const status =
      body.stage === 'models'
        ? 'failed'
        : body.stage === 'chat'
          ? 'chat_verified'
          : 'reachable';
    const result = {
      status,
      errorCode: status === 'failed' ? 'PROVIDER_RESPONSE_INVALID' : null,
      checkedAt: now,
    };
    connections[0].diagnostics[body.stage] = result;
    if (status === 'failed')
      return json(res, { error: { code: 'PROVIDER_RESPONSE_INVALID' } }, 422);
    return json(res, { stage: body.stage, ...result });
  }
  if (
    path.startsWith('/api/admin/provider-connections/') &&
    req.method === 'PATCH'
  ) {
    if (providerMutationBusy)
      return json(res, { error: { code: 'PROVIDER_IN_USE' } }, 409);
    providerEdits.push(body);
    const c = connections.find((c) => path.endsWith(c.id));
    Object.assign(c, {
      name: body.name ?? c.name,
      isEnabled: body.isEnabled ?? c.isEnabled,
      authMode: body.authMode ?? c.authMode,
    });
    return json(res, c);
  }
  if (path.endsWith('/deletion-impact')) {
    const c = connections.find((c) => path.includes('/' + c.id + '/'));
    assert(c);
    return json(res, {
      name: c.name,
      modelCount: c.models.length,
      conversationCount: 1,
      templateCount: 1,
      usedForSummary: true,
      usedForTitle: true,
    });
  }
  if (
    path.startsWith('/api/admin/provider-connections/') &&
    req.method === 'DELETE'
  ) {
    if (providerMutationBusy)
      return json(res, { error: { code: 'PROVIDER_IN_USE' } }, 409);
    const index = connections.findIndex((c) => path.endsWith('/' + c.id));
    assert(index >= 0);
    connections.splice(index, 1);
    res.writeHead(204);
    return res.end();
  }
  if (path.startsWith('/api/admin/provider-models/')) {
    if (
      Object.hasOwn(body, 'imageTokenEstimate') &&
      body.imageTokenEstimate !== null &&
      (!Number.isInteger(body.imageTokenEstimate) ||
        body.imageTokenEstimate < 1024 ||
        body.imageTokenEstimate > 2147483647)
    )
      return fail(res, 400);
    if (modelSaveFail) return fail(res, 503);
    const target = connections
      .flatMap((c) => c.models)
      .find((m) => path.endsWith('/' + m.id));
    assert(target);
    if (req.method === 'DELETE') {
      if (providerMutationBusy)
        return json(res, { error: { code: 'PROVIDER_IN_USE' } }, 409);
      for (const c of connections)
        c.models = c.models.filter((m) => m.id !== target.id);
      res.writeHead(204);
      return res.end();
    }
    Object.assign(target, body);
    return json(res, target);
  }
  if (path === '/api/admin/title-generation') {
    if (req.method === 'PUT') {
      if (titleFail) return fail(res, 409);
      title = { providerModelId: body.providerModelId, version: '2' };
    }
    return json(res, title);
  }
  if (path === '/api/admin/summarization') {
    if (req.method === 'PUT')
      Object.assign(summary.settings, body, { promptVersion: 2 });
    return json(res, summary);
  }
  if (path === '/api/admin/file-settings') {
    if (req.method === 'PUT') Object.assign(fileSettings, body);
    return json(res, fileSettings);
  }
  if (path === '/api/admin/users') return json(res, { users: [fixtureUser] });
  if (path === '/api/admin/users/u1' && req.method === 'PATCH') {
    Object.assign(fixtureUser, body);
    return json(res, fixtureUser);
  }
  if (path === '/api/admin/access')
    return json(res, {
      guest,
      models: [{ ...model, connectionName: '시험', connectionEnabled: true }],
      users: [],
    });
  if (path === '/api/admin/access/guest') {
    Object.assign(guest, body);
    return json(res, {
      guest,
      models: [{ ...model, connectionName: '시험', connectionEnabled: true }],
      users: [],
    });
  }
  if (path === '/api/admin/logs')
    return json(res, { items: [log], page: 1, pageSize: 50, total: 1 });
  if (path === '/api/admin/logs/log1') return json(res, log);
  if (path === '/api/admin/logs/settings')
    return json(res, {
      aiRetentionDays: 30,
      auditRetentionDays: 90,
      fileRetentionDays: 30,
      securityRetentionDays: 30,
      systemRetentionDays: 30,
      lastCleanupAt: null,
      lastCleanupDeletedCount: 0,
    });
  if (path === '/api/admin/usage')
    return json(res, {
      period: url.searchParams.get('period'),
      generatedAt: now,
      since: now,
      totals: {
        ...metric,
        activeModels: 1,
        activeUsers: 1,
        pendingRequests: 0,
      },
      byModel: [
        {
          ...metric,
          modelId: '아주긴한국어모델'.repeat(8),
          providerTemplateId: 'custom-openai',
        },
      ],
      byUser: [
        {
          ...metric,
          principalId: 'u1',
          principalLabel: '사용자',
          principalType: 'user',
        },
      ],
      recent: ['chat', 'summary', 'title'].map((operationType, i) => ({
        id: String(i),
        operationType,
        status: i === 1 ? 'failed' : 'completed',
        inputTokens: i === 1 ? null : 10,
        outputTokens: i === 1 ? null : 5,
        totalTokens: i === 1 ? 0 : 15,
        startedAt: now,
        modelId: 'fixture-model',
        providerTemplateId: 'custom-openai',
        principalLabel: '사용자',
        principalType: 'user',
        durationMs: 123,
      })),
    });
  if (path === '/api/models') return json(res, { models: [] });
  if (path === '/api/chats')
    return json(res, { conversations: [], nextCursor: null });
  return fail(res, 404);
});
let browser, page;
try {
  for (let i = 0; !deployedOrigin && i < 100; i++) {
    if (
      await fetch(`http://127.0.0.1:${nextPort}`).then(
        (r) => r.ok,
        () => false,
      )
    )
      break;
    await new Promise((r) => setTimeout(r, 100));
  }
  const port = await listen(gateway);
  const fixtureOrigin = `http://127.0.0.1:${port}`;
  const origin = deployedOrigin || fixtureOrigin;
  const productionRequests = [];
  browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
    serviceWorkers: 'block',
  });
  if (deployedOrigin) {
    await context.route('**/*', async (route) => {
      const request = route.request();
      const url = new URL(request.url());
      if (url.origin !== deployedOrigin) {
        external.push(url.origin);
        return route.abort();
      }
      if (url.pathname.startsWith('/api/')) {
        const response = await route.fetch({
          url: fixtureOrigin + url.pathname + url.search,
          maxRedirects: 0,
        });
        return route.fulfill({ response });
      }
      assert(
        ['GET', 'HEAD'].includes(request.method()),
        'Production writes are forbidden',
      );
      productionRequests.push({ path: url.pathname, method: request.method() });
      return route.continue();
    });
  }
  await context.addCookies([
    { name: 'modelnaru_csrf', value: 'fixture-csrf', url: origin },
  ]);
  page = await context.newPage();
  const designAudit = installDesignAudit(page, output);
  page.setDefaultTimeout(10000);
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('request', (r) => {
    if (!r.url().startsWith(origin) && !r.url().startsWith('data:'))
      external.push(r.url());
  });
  await page.addInitScript(() => {
    window.__violations = [];
    window.addEventListener('securitypolicyviolation', (e) =>
      window.__violations.push(e.violatedDirective),
    );
  });
  const overflow = async () => {
    const result = await page.evaluate(() => ({
      width: innerWidth,
      scroll: document.documentElement.scrollWidth,
      offenders: [...document.querySelectorAll('body *')]
        .filter(
          (e) =>
            e.getBoundingClientRect().right > innerWidth + 1 &&
            getComputedStyle(e).position !== 'fixed',
        )
        .slice(0, 6)
        .map((e) => e.className),
    }));
    assert.ok(result.scroll <= result.width + 1, JSON.stringify(result));
  };
  const shot = async (name) => {
    await overflow();
    await page.screenshot({
      path: resolve(output, name + '.png'),
      fullPage: true,
    });
    shots.push(name);
  };
  const inspectDialog = async (name) => {
    for (const theme of ['light', 'dark']) {
      await page.evaluate((v) => {
        document.documentElement.dataset.theme = v;
      }, theme);
      for (const width of [320, 1440]) {
        await page.setViewportSize({ width, height: 900 });
        await shot(`${name}-${theme}-${width}`);
      }
    }
  };
  const providerButtonChecks = [];
  const inspectProviderCancel = async (card, name) => {
    const cancel = card.getByRole('button', { name: '취소', exact: true });
    const secondary = card.getByRole('button', {
      name: '수정 닫기',
      exact: true,
    });
    const appearance = (el) => {
      const style = getComputedStyle(el);
      return [
        'backgroundColor',
        'color',
        'borderColor',
        'borderStyle',
        'borderRadius',
      ].map((key) => style[key]);
    };
    for (const theme of ['light', 'dark']) {
      await page.evaluate((value) => {
        document.documentElement.dataset.theme = value;
      }, theme);
      for (const width of [320, 1440]) {
        await page.setViewportSize({ width, height: 1000 });
        await cancel.scrollIntoViewIfNeeded();
        await page.mouse.move(0, 0);
        await shot(`${name}-cancel-${theme}-${width}`);
        assert.deepEqual(
          await cancel.evaluate(appearance),
          await secondary.evaluate(appearance),
        );
        const box = await cancel.boundingBox();
        assert.ok(box.width >= 44 && box.height >= 44);
        providerButtonChecks.push({
          kind: name,
          theme,
          viewport: width,
          secondaryStyle: true,
        });
      }
    }
    const editsBeforeCancel = providerEdits.length;
    await cancel.click();
    await card.getByRole('button', { name: '수정', exact: true }).waitFor();
    assert.equal(providerEdits.length, editsBeforeCancel);
  };
  await page.goto(origin);
  await page.getByRole('heading', { name: '사용자 로그인' }).waitFor();
  assert.equal(await page.locator('.admin-workspace').count(), 0);
  assert.equal(
    await page
      .locator('.login-mode, a[href^="/admin"], input[name="totp"]')
      .count(),
    0,
  );
  const routeChecks = [];
  let releaseSession;
  sessionGate = new Promise((done) => {
    releaseSession = done;
  });
  await page.goto(origin + '/admin');
  await page.getByRole('status').filter({ hasText: '세션 확인 중' }).waitFor();
  assert.equal(await page.locator('.admin-workspace').count(), 0);
  assert.equal(
    requests.filter((r) => r.path.startsWith('/api/admin/')).length,
    0,
  );
  sessionGate = null;
  releaseSession();
  await page.waitForURL(origin + '/admin/login');
  await page.getByRole('heading', { name: '관리자 로그인' }).waitFor();
  assert(
    (
      await page.locator('meta[name="robots"]').getAttribute('content')
    ).includes('noindex'),
  );
  await page.getByRole('link', { name: '사용자 로그인으로 돌아가기' }).click();
  await page.waitForURL(origin + '/');
  await page.getByRole('heading', { name: '사용자 로그인' }).waitFor();
  routeChecks.push(
    'anonymous admin redirect; pending session hides admin; return to user',
  );
  loginFail = true;
  await page.getByLabel('사용자 ID', { exact: true }).fill('member');
  await page.getByLabel('비밀번호', { exact: true }).fill('fixture-password');
  await page.getByRole('button', { name: '로그인', exact: true }).click();
  await page.getByRole('alert').filter({ hasText: '확인하세요' }).waitFor();
  assert.ok(!(await page.locator('body').innerText()).includes('NEVER_RENDER'));
  for (const id of ['username', 'password']) {
    assert.equal(
      await page.locator('#' + id).getAttribute('aria-invalid'),
      'true',
    );
    assert.equal(
      await page.locator('#' + id).getAttribute('aria-describedby'),
      'login-error',
    );
  }
  assert.equal(
    await page.evaluate(() => document.activeElement.id),
    'username',
  );

  for (const theme of ['light', 'dark'])
    for (const width of [320, 390, 768, 1023, 1024, 1280, 1440, 1920, 2560]) {
      await page.evaluate(
        (t) => (document.documentElement.dataset.theme = t),
        theme,
      );
      await page.setViewportSize({ width, height: 900 });
      assert.equal(await page.locator('#guest-experience').count(), 0);
      assert.equal(
        await page
          .locator('.login-mode, a[href^="/admin"], input[name="totp"]')
          .count(),
        0,
      );
      await shot(`${theme}-${width}-entry`);
    }
  const faviconUrl = await page
    .locator('link[rel="icon"][type="image/svg+xml"]')
    .getAttribute('href');
  assert(faviconUrl.includes('monogram-2'));
  const faviconResponse = await page.request.get(origin + faviconUrl);
  assert(faviconResponse.ok());
  assert((await faviconResponse.text()).includes('M3 17V7l6 10V7l6 10V7l6 10'));
  await page.route('**/api/auth/login', (route) =>
    route.fulfill({ status: 500, contentType: 'application/json', body: '{}' }),
  );
  await page.getByRole('button', { name: '로그인', exact: true }).click();
  await page
    .getByText('로그인 처리 중 오류가 발생했습니다. 다시 시도하세요.', {
      exact: true,
    })
    .waitFor();
  assert.equal(
    await page.locator('#username').getAttribute('aria-invalid'),
    null,
  );
  assert.equal(
    await page.locator('#password').getAttribute('aria-invalid'),
    null,
  );
  await page.unroute('**/api/auth/login');
  const authLayouts = [];
  loginFail = false;
  const beginAdminTotp = async () => {
    await page.getByLabel('관리자 ID', { exact: true }).fill('administrator');
    await page.getByLabel('비밀번호', { exact: true }).fill('fixture-password');
    await page.getByRole('button', { name: '로그인', exact: true }).click();
    await page
      .getByRole('heading', { name: '2단계 인증', exact: true })
      .waitFor();
    assert.equal(principal, null, 'password alone must not authenticate');
    assert.equal(
      await page
        .locator('input[name="username"], input[name="password"]')
        .count(),
      0,
    );
    assert.equal(await page.evaluate(() => document.activeElement?.id), 'totp');
    assert.equal(
      await page.evaluate(() =>
        document.cookie.includes('modelnaru_admin_challenge'),
      ),
      false,
    );
    assert.equal(
      await page.evaluate(() =>
        JSON.stringify([
          Object.entries(localStorage),
          Object.entries(sessionStorage),
        ]).includes('fixture-password'),
      ),
      false,
    );
  };
  for (const theme of ['light', 'dark']) {
    await page.evaluate((t) => {
      localStorage.setItem('modelnaru-theme', t);
      document.documentElement.dataset.theme = t;
    }, theme);
    for (const width of [320, 390, 768, 1023, 1024, 1280, 1440, 1920, 2560]) {
      await page.setViewportSize({ width, height: 600 });
      await page.goto(origin);
      await page.getByRole('heading', { name: '사용자 로그인' }).waitFor();
      await page.evaluate(() => scrollTo(0, 0));
      const bounds = () =>
        page
          .locator('.auth-card')
          .evaluateAll((els) =>
            els.map((el) => el.getBoundingClientRect().toJSON()),
          );
      const user = await bounds();
      assert.equal(await page.locator('input[name="totp"]').count(), 0);
      assert.equal(await page.locator('.auth-totp-slot').count(), 0);
      assert.equal(
        await page
          .locator('.auth-card')
          .evaluate((el) => new FormData(el).has('totp')),
        false,
      );
      if ([390, 1440, 2560].includes(width))
        await shot(`${theme}-${width}-user-stable`);
      await page.goto(origin + '/admin/login');
      await page.getByRole('heading', { name: '관리자 로그인' }).waitFor();
      await page.evaluate(() => scrollTo(0, 0));
      const admin = await bounds();
      assert.equal(await page.locator('.login-mode, .brand-panel').count(), 0);
      assert(
        Math.abs((admin[0].left + admin[0].right) / 2 - width / 2) <= 1,
        'admin card centered',
      );
      await page.reload();
      await page.getByRole('heading', { name: '관리자 로그인' }).waitFor();
      await page.evaluate(() => scrollTo(0, 0));
      assert.deepEqual(
        await bounds(),
        admin,
        'direct admin login reload preserves layout',
      );
      assert.equal(await page.locator('.auth-totp-slot').count(), 0);
      if ([390, 1440, 2560].includes(width))
        await shot(`${theme}-${width}-admin-stable`);
      await beginAdminTotp();
      await page.evaluate(() => scrollTo(0, 0));
      const totp = await bounds();
      assert(
        Math.abs((totp[0].left + totp[0].right) / 2 - width / 2) <= 1,
        'TOTP card centered',
      );
      assert.equal(
        await page.getByLabel('인증 앱 코드').getAttribute('required'),
        '',
      );
      authLayouts.push({ theme, width, user, admin, totp });
      if ([320, 390, 1440, 2560].includes(width))
        await shot(`${theme}-${width}-admin-totp`);
      await page.getByLabel('인증 앱 코드').scrollIntoViewIfNeeded();
      await page.getByLabel('인증 앱 코드').fill('123456');
      await page.reload();
      await page.getByRole('heading', { name: '관리자 로그인' }).waitFor();
      assert.equal(
        await page.getByLabel('비밀번호', { exact: true }).inputValue(),
        '',
      );
      assert.equal(await page.locator('.auth-totp-slot').count(), 0);
    }
  }
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(origin + '/admin/login');
  await page.getByRole('heading', { name: '관리자 로그인' }).waitFor();
  loginFail = false;
  assert.equal(
    await page.getByLabel('비밀번호', { exact: true }).inputValue(),
    '',
  );
  await page.getByLabel('관리자 ID', { exact: true }).fill('administrator');
  await page.getByLabel('비밀번호', { exact: true }).fill('wrong-password');
  await page.getByRole('button', { name: '로그인', exact: true }).click();
  await page
    .getByText('관리자 ID 또는 비밀번호를 확인하세요.', { exact: true })
    .waitFor();
  assert.equal(await page.locator('.auth-totp-slot').count(), 0);
  await shot('admin-login-invalid-password');
  await beginAdminTotp();
  const loginRequestsBeforeTotp = requests.filter(
    (r) => r.path === '/api/auth/admin-login/totp',
  ).length;
  await page
    .getByRole('button', { name: '인증하고 로그인', exact: true })
    .click();
  assert.equal(
    requests.filter((r) => r.path === '/api/auth/admin-login/totp').length,
    loginRequestsBeforeTotp,
  );
  await page.getByLabel('인증 앱 코드').fill('12345');
  await page
    .getByRole('button', { name: '인증하고 로그인', exact: true })
    .click();
  assert.equal(
    requests.filter((r) => r.path === '/api/auth/admin-login/totp').length,
    loginRequestsBeforeTotp,
  );
  await page.getByLabel('인증 앱 코드').fill('000000');
  await page
    .getByRole('button', { name: '인증하고 로그인', exact: true })
    .click();
  await page
    .getByText('인증 앱 코드를 확인하세요.', {
      exact: true,
    })
    .waitFor();
  assert.equal(
    await page.locator('#totp').getAttribute('aria-invalid'),
    'true',
  );
  assert.equal(
    await page.locator('#totp').getAttribute('aria-describedby'),
    'login-error',
  );
  await shot('admin-login-invalid-totp');
  assert.equal(await page.getByLabel('인증 앱 코드').inputValue(), '');
  await page
    .getByRole('button', { name: '계정 다시 입력', exact: true })
    .click();
  await page.getByRole('heading', { name: '관리자 로그인' }).waitFor();
  assert.equal(adminChallenge, false);
  assert.equal(
    await page.getByLabel('비밀번호', { exact: true }).inputValue(),
    '',
  );
  await beginAdminTotp();
  adminChallenge = false;
  await page.getByLabel('인증 앱 코드').fill('123456');
  await page
    .getByRole('button', { name: '인증하고 로그인', exact: true })
    .click();
  await page
    .getByText(
      '인증 시간이 만료되었거나 인증 정보가 없습니다. 다시 로그인하세요.',
      { exact: true },
    )
    .waitFor();
  await page.getByRole('heading', { name: '관리자 로그인' }).waitFor();
  await shot('admin-login-expired-challenge');
  await beginAdminTotp();
  loginLimited = true;
  await page.getByLabel('인증 앱 코드').fill('123456');
  await page
    .getByRole('button', { name: '인증하고 로그인', exact: true })
    .click();
  await page
    .getByText('로그인 시도가 많습니다. 잠시 후 다시 시도하세요.', {
      exact: true,
    })
    .waitFor();
  await shot('admin-login-rate-limited');
  loginLimited = false;
  await beginAdminTotp();
  assert.equal(
    requests.filter((r) => r.path.startsWith('/api/admin/')).length,
    0,
  );
  await page.getByLabel('인증 앱 코드').fill('123456');
  await page
    .getByRole('button', { name: '인증하고 로그인', exact: true })
    .click();
  await page.waitForURL(origin + '/admin');
  await page.getByRole('heading', { name: '사용량', exact: true }).waitFor();
  assert(
    (
      await page.locator('meta[name="robots"]').getAttribute('content')
    ).includes('noindex'),
  );
  for (const path of ['/', '/admin/login', '/guest']) {
    await page.goto(origin + path);
    await page.waitForURL(origin + '/admin');
    await page.getByRole('heading', { name: '사용량', exact: true }).waitFor();
  }
  await page.reload();
  await page.getByRole('heading', { name: '사용량', exact: true }).waitFor();
  routeChecks.push(
    'admin password then TOTP; no password storage/session before TOTP; required/invalid/expired/cancelled/rate-limited challenge; login and reload; existing admin redirects',
  );
  await page.getByRole('cell', { name: /미보고 포함/ }).waitFor();
  await page.getByRole('cell', { name: '제목', exact: true }).waitFor();
  const nav = (name) =>
    page
      .getByRole('navigation', { name: '관리자 메뉴' })
      .getByRole('button', { name, exact: true });
  await page.route('**/api/admin/usage?*', (route) =>
    route.fulfill({ status: 500, contentType: 'application/json', body: '{}' }),
  );
  await nav('로그').click();
  await nav('사용량').click();
  await page.locator('.usage-dashboard .error-banner').waitFor();
  assert.equal(
    await page.locator('.usage-dashboard .error-banner').getAttribute('role'),
    'alert',
  );
  await page.unroute('**/api/admin/usage?*');
  await nav('Provider').click();
  await page.locator('#provider-name').fill('미저장 초안 보존');
  await nav('사용량').click();
  const unsaved = page.getByRole('dialog', {
    name: '미저장 변경사항',
    exact: true,
  });
  await unsaved.waitFor();
  assert.equal(
    await unsaved
      .getByRole('button', { name: '계속 편집' })
      .evaluate((el) => el === document.activeElement),
    true,
  );
  await unsaved.getByRole('button', { name: '계속 편집' }).click();
  assert.equal(
    await page.locator('#provider-name').inputValue(),
    '미저장 초안 보존',
  );
  await nav('사용량').click();
  await unsaved.getByRole('button', { name: '변경사항 버리고 이동' }).click();
  await nav('Provider').click();
  assert.equal(await page.locator('#provider-name').inputValue(), '');
  await page.route('**/api/admin/provider-connections', (route) =>
    route.request().method() === 'POST'
      ? route.fulfill({
          status: 400,
          contentType: 'application/json',
          body: JSON.stringify({ error: { code: 'PROVIDER_AUTH_FAILED' } }),
        })
      : route.continue(),
  );
  await page
    .getByLabel('서비스 제공자', { exact: true })
    .selectOption('openai');
  await page.locator('#provider-name').fill('저장 실패 초안');
  await page.locator('#provider-key').fill('fixture-only');
  await page.getByRole('button', { name: '연결 시험 및 등록' }).click();
  await page.locator('.provider-management .error-banner').waitFor();
  assert.equal(
    await page
      .locator('.provider-management .error-banner')
      .getAttribute('role'),
    'alert',
  );
  await nav('사용량').click();
  await unsaved.waitFor();
  await unsaved.press('Escape');
  assert.equal(
    await page.locator('#provider-name').inputValue(),
    '저장 실패 초안',
  );
  await nav('사용량').click();
  await unsaved.getByRole('button', { name: '변경사항 버리고 이동' }).click();
  await page.unroute('**/api/admin/provider-connections');
  await nav('Provider').click();

  await page.getByText('로컬 시험 연결', { exact: true }).waitFor();
  const order = await page
    .locator('.provider-management')
    .evaluate((el) =>
      [...el.children]
        .filter((el) =>
          el.matches(
            '.provider-create-form, .custom-provider, .provider-catalog',
          ),
        )
        .map((el) => el.className),
    );
  assert.deepEqual(order, [
    'provider-create-form',
    'custom-provider',
    'provider-catalog',
  ]);
  await page
    .getByLabel('서비스 제공자', { exact: true })
    .selectOption('openai');
  await page.locator('#provider-name').fill('일반 등록 시험');
  await page.locator('#provider-key').fill('fixture-not-a-real-key');
  await page.getByRole('button', { name: '연결 시험 및 등록' }).click();
  await page
    .getByRole('heading', { name: '일반 등록 시험', exact: true })
    .waitFor();
  assert.equal(await page.locator('#provider-key').inputValue(), '');
  await page
    .locator('.provider-card')
    .filter({
      has: page.getByRole('heading', { name: '로컬 시험 연결', exact: true }),
    })
    .getByRole('button', { name: '모델 관리', exact: true })
    .click();

  const modelRow = page
    .locator('.provider-model')
    .filter({
      has: page.locator('small').filter({ hasText: /^fixture-model$/ }),
    })
    .first();
  assert.equal(await modelRow.locator('.model-image-settings').count(), 0);
  const imageToggle = modelRow.getByLabel('이미지 입력', { exact: true });
  assert.equal(model.imageTokenEstimate, null);
  assert.equal(await imageToggle.isDisabled(), false);
  modelSaveFail = true;
  await imageToggle.click();
  await page
    .getByText('Provider 요청을 처리하지 못했습니다.', { exact: true })
    .waitFor();
  assert.equal(await imageToggle.isChecked(), false);
  assert.equal(model.supportsImageInput, false);
  modelSaveFail = false;
  await imageToggle.click();
  await page.waitForFunction(
    () =>
      document.querySelector('.provider-model input[type=checkbox]').checked,
  );
  assert.equal(model.supportsImageInput, true);
  assert.equal(model.imageTokenEstimate, null);
  assert.equal(contextBudget(model, 8192, 1024, 1, 2048).input, 4096);
  await page.getByRole('button', { name: '새로고침', exact: true }).click();
  await imageToggle.waitFor();
  assert.equal(await imageToggle.isChecked(), true);
  await imageToggle.click();
  await page.waitForFunction(
    () =>
      !document.querySelector('.provider-model input[type=checkbox]').checked,
  );
  assert.equal(model.supportsImageInput, false);
  const extraModels = [
    ['sort-z', 'z-model', 'Model 10'],
    ['sort-a', 'a-model', 'model 2'],
    ['sort-b', 'b-model', 'MODEL 2'],
    ['sort-ko', 'ko-model', '가나다'],
    ['sort-disabled', 'disabled-model', '나라마'],
  ].map(([id, modelId, displayName]) => ({
    ...model,
    id,
    modelId,
    displayName,
    isEnabled: false,
    isAvailable: id !== 'sort-disabled',
  }));
  connections[0].models.push(...extraModels);
  await page
    .locator('.provider-card')
    .first()
    .getByRole('button', { name: '동기화', exact: true })
    .click();
  await page
    .getByText('모델 목록을 동기화했습니다.', { exact: false })
    .waitFor();
  const sorted = await page
    .locator('.provider-card')
    .first()
    .locator('.provider-model > div > small')
    .allTextContents();
  assert.deepEqual(sorted, [
    'ko-model',
    'disabled-model',
    'fixture-model',
    'a-model',
    'b-model',
    'z-model',
  ]);
  const otherRow = page
    .locator('.provider-model')
    .filter({ has: page.locator('small').filter({ hasText: /^a-model$/ }) })
    .first();
  const modelGeometry = () =>
    otherRow.evaluate((row) => {
      const origin = row.getBoundingClientRect();
      return [...row.children].map((el) => {
        const box = el.getBoundingClientRect();
        return {
          x: box.x - origin.x,
          y: box.y - origin.y,
          width: box.width,
          height: box.height,
        };
      });
    });
  for (const theme of ['light', 'dark']) {
    await page.evaluate((value) => {
      document.documentElement.dataset.theme = value;
    }, theme);
    for (const width of [320, 1440]) {
      await page.setViewportSize({ width, height: 1000 });
      await otherRow.scrollIntoViewIfNeeded();
      const disabledGeometry = await modelGeometry();
      const disabledButton = otherRow.getByRole('button', {
        name: '사용 안 함',
        exact: true,
      });
      const disabledBox = await disabledButton.boundingBox();
      await shot(`model-status-off-${theme}-${width}`);
      await disabledButton.click();
      const enabledButton = otherRow.getByRole('button', {
        name: '사용 중',
        exact: true,
      });
      await enabledButton.waitFor();
      await shot(`model-status-on-${theme}-${width}`);
      const enabledBox = await enabledButton.boundingBox();
      assert.ok(enabledBox.width >= 96 && enabledBox.height >= 44);
      assert.equal(enabledBox.width, disabledBox.width);
      assert.deepEqual(await modelGeometry(), disabledGeometry);
      providerButtonChecks.push({
        kind: 'model-status',
        theme,
        viewport: width,
        buttonWidth: enabledBox.width,
        stable: true,
      });
      await enabledButton.click();
      await otherRow
        .getByRole('button', { name: '사용 안 함', exact: true })
        .waitFor();
      assert.deepEqual(await modelGeometry(), disabledGeometry);
    }
  }
  await otherRow
    .getByRole('button', { name: '사용 안 함', exact: true })
    .click();
  await page.waitForFunction(() =>
    [...document.querySelectorAll('.provider-model')].some(
      (el) =>
        el.textContent.includes('a-model') &&
        el.textContent.includes('사용 중'),
    ),
  );
  await shot('image-capability-1440');
  await page
    .locator('.provider-card')
    .first()
    .locator('.provider-model-list')
    .evaluate((el) => {
      const first = el.querySelector('.provider-model');
      el.scrollTop +=
        first.getBoundingClientRect().top - el.getBoundingClientRect().top;
    });
  await page
    .locator('.provider-card')
    .first()
    .screenshot({ path: resolve(output, 'models-collapsed-1440.png') });
  shots.push('models-collapsed-1440');

  await page.setViewportSize({ width: 390, height: 900 });
  await imageToggle.scrollIntoViewIfNeeded();
  assert.equal(await imageToggle.isDisabled(), false);
  await shot('image-capability-390');
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.getByRole('button', { name: '네트워크 시험' }).click();
  await page.getByText('네트워크: 접속 가능', { exact: true }).waitFor();
  await page.getByRole('button', { name: '인증·모델 조회 시험' }).click();
  await page.getByText('인증·모델 조회: 실패', { exact: true }).waitFor();
  await page.getByLabel('시험 모델', { exact: true }).selectOption(model.id);
  const testsBefore = requests.filter((r) => r.path.endsWith('/test')).length;
  await page.getByRole('button', { name: '채팅 시험', exact: true }).click();
  assert.equal(
    requests.filter((r) => r.path.endsWith('/test')).length,
    testsBefore,
  );
  await page
    .getByRole('dialog')
    .getByRole('button', { name: '돌아가기' })
    .click();
  await page.getByRole('button', { name: '채팅 시험', exact: true }).click();
  await page.getByRole('button', { name: '비용 확인 후 실행' }).click();
  await page.getByText('채팅: 채팅 확인', { exact: true }).waitFor();
  await page.getByText('수동 모델 추가', { exact: true }).click();
  assert.equal(await modelRow.locator('.model-reasoning-settings').count(), 0);
  assert.deepEqual(model.reasoningConfig, storedReasoning);
  for (const theme of ['light', 'dark']) {
    await page.evaluate((value) => {
      document.documentElement.dataset.theme = value;
    }, theme);
    for (const width of [390, 1440]) {
      await page.setViewportSize({ width, height: 1000 });
      await modelRow.scrollIntoViewIfNeeded();
      await shot(`model-controls-${theme}-${width}`);
    }
  }
  await page.getByLabel('모델 ID', { exact: true }).fill('manual-model');
  await page.getByRole('button', { name: '모델 추가', exact: true }).click();
  await page
    .locator('.provider-model small')
    .filter({ hasText: 'manual-model' })
    .waitFor();
  const customCard = page.locator('.provider-card').first();
  const manualRow = customCard
    .locator('.provider-model')
    .filter({ hasText: 'manual-model' });
  await manualRow
    .getByRole('button', { name: '모델 수정', exact: true })
    .click();
  const modelForm = customCard.locator('.custom-model-form');
  await modelForm.getByLabel('모델 ID', { exact: true }).fill('GP-manual');
  await modelForm.getByLabel('표시 이름', { exact: true }).fill('한글 [모델]');
  await modelForm.getByLabel('컨텍스트 한도', { exact: true }).fill('32768');
  await modelForm.getByLabel('출력 토큰 한도', { exact: true }).fill('');
  modelSaveFail = true;
  await modelForm
    .getByRole('button', { name: '모델 저장', exact: true })
    .click();
  await customCard
    .locator('.custom-model-form button[type="submit"]')
    .waitFor({ state: 'visible' });
  await page
    .getByText('Provider 요청을 처리하지 못했습니다.', { exact: true })
    .waitFor();
  assert.equal(
    await modelForm.getByLabel('모델 ID', { exact: true }).inputValue(),
    'GP-manual',
  );
  modelSaveFail = false;
  await modelForm
    .getByRole('button', { name: '모델 저장', exact: true })
    .click();
  await customCard
    .locator('.provider-model small')
    .filter({ hasText: 'GP-manual' })
    .waitFor();
  const search = customCard.getByLabel('모델 검색', { exact: true });
  const beforeFilter = requests.length;
  for (const query of ['gp', ' GP ', '한글', '[']) {
    await search.fill(query);
    assert.equal(await customCard.locator('.provider-model').count(), 1);
    assert.ok(
      (await customCard.locator('.provider-model').innerText()).includes(
        'GP-manual',
      ),
    );
  }
  for (const query of ['%', 'no-model-match']) {
    await search.fill(query);
    await customCard
      .getByText('일치하는 모델이 없습니다.', { exact: true })
      .waitFor();
    assert.equal(await customCard.locator('.provider-model').count(), 0);
  }
  assert.equal(requests.length, beforeFilter);
  await search.fill('gp');
  await customCard
    .getByRole('button', { name: '모델 접기', exact: true })
    .click();
  await customCard
    .getByRole('button', { name: '모델 관리', exact: true })
    .click();
  assert.equal(await search.inputValue(), 'gp');
  for (const theme of ['dark', 'light']) {
    await page.evaluate((value) => {
      document.documentElement.dataset.theme = value;
    }, theme);
    for (const width of [390, 1440]) {
      await page.setViewportSize({ width, height: 1000 });
      await search.scrollIntoViewIfNeeded();
      await shot(`custom-model-filter-${theme}-${width}`);
      await customCard
        .getByRole('button', { name: '모델 수정', exact: true })
        .click();
      await modelForm.scrollIntoViewIfNeeded();
      await shot(`custom-model-edit-${theme}-${width}`);
      await modelForm
        .getByRole('button', { name: '취소', exact: true })
        .click();
    }
  }
  const editedRow = customCard
    .locator('.provider-model')
    .filter({ hasText: 'GP-manual' });
  const beforeDelete = requests.filter((r) => r.method === 'DELETE').length;
  await editedRow
    .getByRole('button', { name: '모델 삭제', exact: true })
    .click();
  await page
    .getByRole('dialog', { name: '삭제 확인', exact: true })
    .getByRole('button', { name: '취소', exact: true })
    .click();
  assert.equal(
    requests.filter((r) => r.method === 'DELETE').length,
    beforeDelete,
  );
  providerMutationBusy = true;
  await editedRow
    .getByRole('button', { name: '모델 삭제', exact: true })
    .click();
  await page
    .getByRole('dialog', { name: '삭제 확인', exact: true })
    .getByRole('button', { name: '삭제', exact: true })
    .click();
  await page
    .getByText('활성 작업이 끝난 뒤 연결을 변경하세요.', { exact: true })
    .waitFor();
  assert.equal(await editedRow.count(), 1);
  providerMutationBusy = false;
  await editedRow
    .getByRole('button', { name: '모델 삭제', exact: true })
    .click();
  await page
    .getByRole('dialog', { name: '삭제 확인', exact: true })
    .getByRole('button', { name: '삭제', exact: true })
    .click();
  await customCard
    .getByText('일치하는 모델이 없습니다.', { exact: true })
    .waitFor();
  await search.fill('');
  // Discovered custom models expose the same editing path.
  const discoveredRow = customCard
    .locator('.provider-model')
    .filter({ hasText: 'fixture-model' });
  await discoveredRow
    .getByRole('button', { name: '모델 수정', exact: true })
    .click();
  await modelForm
    .getByLabel('표시 이름', { exact: true })
    .fill('수정한 조회 모델');
  await modelForm
    .getByRole('button', { name: '모델 저장', exact: true })
    .click();
  await customCard.getByText('수정한 조회 모델', { exact: true }).waitFor();
  await page.getByText('커스텀·로컬 Provider 등록', { exact: true }).click();
  const form = page.locator('.custom-provider').first();
  await form.getByLabel('연결 이름').fill('추가 연결');
  await form.getByLabel('기본 주소').fill('http://192.0.2.1:8080/v1');
  await form.getByLabel('목적지').selectOption('local');
  await form.getByLabel('승인할 IP').fill('192.0.2.1');
  await form.getByLabel('승인할 포트').fill('8080');
  await form.getByRole('combobox', { name: /^인증/ }).selectOption('none');
  await form.getByRole('button', { name: '연결 저장' }).click();
  await page.getByRole('heading', { name: '추가 연결', exact: true }).waitFor();
  assert.ok(
    !(await page.locator('.provider-list').innerText()).includes('192.0.2.1'),
  );
  const editForm = page.locator('.provider-list .custom-provider').first();
  await page
    .locator('.provider-card')
    .first()
    .getByRole('button', { name: '수정', exact: true })
    .click();
  await editForm.getByLabel('연결 이름').fill('수정한 연결');
  await editForm
    .getByRole('combobox', { name: /^인증/ })
    .selectOption('bearer');
  await editForm.getByLabel('새 API 키').fill('fixture-key-not-a-real-secret');
  await editForm.getByRole('button', { name: '연결 저장' }).click();
  await page
    .getByRole('heading', { name: '수정한 연결', exact: true })
    .waitFor();
  await page
    .locator('.provider-card')
    .first()
    .getByRole('button', { name: '수정', exact: true })
    .click();
  assert.equal(await editForm.getByLabel('새 API 키').inputValue(), '');
  assert.ok(
    !(await page.locator('body').innerText()).includes(
      'fixture-key-not-a-real-secret',
    ),
  );
  await editForm.getByLabel('연결 이름').fill('저장하지 않을 커스텀 초안');
  await inspectProviderCancel(
    page.locator('.provider-card').first(),
    'custom-provider',
  );
  await page
    .getByRole('heading', { name: '수정한 연결', exact: true })
    .waitFor();
  const builtinCard = page.locator('.provider-card').filter({
    has: page.getByRole('heading', { name: '일반 등록 시험', exact: true }),
  });
  await builtinCard
    .getByRole('button', { name: '모델 관리', exact: true })
    .click();
  assert.equal(
    await builtinCard
      .getByRole('button', { name: '모델 수정', exact: true })
      .count(),
    0,
  );
  assert.equal(
    await builtinCard
      .getByRole('button', { name: '모델 삭제', exact: true })
      .count(),
    0,
  );
  await builtinCard
    .getByLabel('모델 검색', { exact: true })
    .fill('no-model-match');
  await builtinCard
    .getByText('일치하는 모델이 없습니다.', { exact: true })
    .waitFor();
  await builtinCard.getByLabel('모델 검색', { exact: true }).fill('');
  await builtinCard.getByRole('button', { name: '수정', exact: true }).click();
  await builtinCard.getByLabel('새 API 키').fill('fixture-builtin-rotation');
  await builtinCard
    .getByRole('button', { name: '연결 저장', exact: true })
    .click();
  await builtinCard
    .getByRole('button', { name: '수정', exact: true })
    .waitFor();
  assert.equal(providerEdits.at(-1).apiKey, 'fixture-builtin-rotation');
  await builtinCard.getByRole('button', { name: '수정', exact: true }).click();
  assert.equal(await builtinCard.getByLabel('새 API 키').inputValue(), '');
  await builtinCard
    .getByRole('button', { name: '연결 저장', exact: true })
    .click();
  await builtinCard
    .getByRole('button', { name: '수정', exact: true })
    .waitFor();
  assert.equal(Object.hasOwn(providerEdits.at(-1), 'apiKey'), false);
  await builtinCard.getByRole('button', { name: '수정', exact: true }).click();
  await builtinCard.getByLabel('연결 이름').fill('저장하지 않을 내장 초안');
  await inspectProviderCancel(builtinCard, 'builtin-provider');
  await builtinCard
    .getByRole('heading', { name: '일반 등록 시험', exact: true })
    .waitFor();
  const addedCard = page.locator('.provider-card').filter({
    has: page.getByRole('heading', { name: '추가 연결', exact: true }),
  });
  await addedCard.getByRole('button', { name: '삭제', exact: true }).click();
  const impactConfirm = page.getByRole('dialog', {
    name: '삭제 확인',
    exact: true,
  });
  assert(
    (await impactConfirm.innerText()).includes(
      '기존 대화와 사용량 기록은 보존',
    ),
  );
  await inspectDialog('delete-confirm');
  await impactConfirm.press('Escape');
  await page.waitForFunction(
    () =>
      !document.querySelector('.provider-list button.danger-button').disabled,
  );
  assert.equal(await addedCard.count(), 1);
  providerMutationBusy = true;
  await addedCard.getByRole('button', { name: '삭제', exact: true }).click();
  await page
    .getByRole('dialog', { name: '삭제 확인', exact: true })
    .getByRole('button', { name: '삭제', exact: true })
    .click();
  await page.getByText('활성 작업이 끝난 뒤 연결을 변경하세요.').waitFor();
  assert.equal(await addedCard.count(), 1);
  providerMutationBusy = false;
  await addedCard.getByRole('button', { name: '삭제', exact: true }).click();
  await page
    .getByRole('dialog', { name: '삭제 확인', exact: true })
    .getByRole('button', { name: '삭제', exact: true })
    .click();
  await addedCard.waitFor({ state: 'detached' });
  assert(
    !(await page.locator('body').innerText()).includes(
      'fixture-builtin-rotation',
    ),
  );
  await nav('서버 설정').click();
  await page.getByLabel('제목 생성 모델').selectOption(model.id);
  titleFail = true;
  await page.getByRole('button', { name: '제목 설정 저장' }).click();
  await page.getByText(/초안은 유지됩니다/).waitFor();
  assert.equal(
    await page.getByText(/초안은 유지됩니다/).getAttribute('role'),
    'alert',
  );
  assert.equal(await page.getByLabel('제목 생성 모델').inputValue(), model.id);
  titleFail = false;
  await page.getByRole('button', { name: '제목 설정 저장' }).click();
  await page.getByText('자동 제목 설정을 저장했습니다.').waitFor();
  assert.equal(
    await page.getByText('자동 제목 설정을 저장했습니다.').getAttribute('role'),
    'status',
  );
  assert.equal(title.providerModelId, model.id);
  await page.getByLabel('요약 모델', { exact: true }).selectOption(model.id);
  await page
    .getByRole('button', { name: '요약 설정 저장', exact: true })
    .click();
  await page
    .getByText('자동 요약 설정을 저장했습니다.', { exact: true })
    .waitFor();
  assert.equal(summary.settings.providerModelId, model.id);
  await page.getByLabel('보관 일수').fill('45');
  await page.getByRole('button', { name: '보관 기간 저장' }).click();
  await page
    .getByText(
      '보관 기간을 저장했습니다. 기존 첨부파일에도 새 기간이 적용됩니다.',
      { exact: true },
    )
    .waitFor();
  assert.equal(fileSettings.retentionDays, 45);
  await nav('접근·모델').click();
  await page.getByLabel('게스트 파일 첨부 허용').uncheck();
  await page
    .getByRole('button', { name: '게스트 설정 저장', exact: true })
    .click();
  await page
    .getByText('게스트 체험 설정을 저장했습니다.', { exact: true })
    .waitFor();
  assert.equal(guest.fileUploadEnabled, false);
  await page.getByRole('button', { name: '편집', exact: true }).click();
  const userDialog = page.getByRole('dialog', { name: '사용자 정보 변경' });
  await userDialog.waitFor();
  await inspectDialog('user-edit-dialog');
  await userDialog.getByLabel('표시 이름').fill('수정한 사용자');
  await userDialog.getByRole('button', { name: '저장', exact: true }).click();
  await userDialog.waitFor({ state: 'detached' });
  assert.equal(fixtureUser.displayName, '수정한 사용자');
  await page.getByRole('button', { name: '비밀번호', exact: true }).click();
  const passwordDialog = page.getByRole('dialog', { name: '비밀번호 변경' });
  await passwordDialog.waitFor();
  await inspectDialog('password-dialog');
  for (let i = 0; i < 10; i++) {
    await page.keyboard.press('Tab');
    assert.ok(
      await passwordDialog.evaluate((d) => d.contains(document.activeElement)),
    );
  }
  await page.keyboard.press('Escape');
  assert.equal(
    await page
      .getByRole('button', { name: '비밀번호', exact: true })
      .evaluate((e) => e === document.activeElement),
    true,
  );
  await nav('로그').click();
  await page.getByText(log.action, { exact: true }).click();
  await page.getByRole('dialog', { name: '로그 상세' }).waitFor();
  await inspectDialog('log-detail-dialog');
  await page.keyboard.press('Escape');
  assert.equal(await page.getByRole('dialog').count(), 0);
  await page.getByRole('button', { name: '보관 설정', exact: true }).click();
  await page.getByRole('dialog', { name: '로그 보관기간' }).waitFor();
  await inspectDialog('log-retention-dialog');
  await page.keyboard.press('Escape');
  await page.setViewportSize({ width: 720, height: 500 });
  await shot('200percent-equivalent-reflow');
  for (const theme of ['light', 'dark'])
    for (const width of [320, 390, 768, 1023, 1024, 1280, 1440, 1920, 2560]) {
      await page.evaluate(
        (t) => (document.documentElement.dataset.theme = t),
        theme,
      );
      await page.setViewportSize({ width, height: 900 });
      for (const name of [
        '사용량',
        'Provider',
        '접근·모델',
        '로그',
        '서버 설정',
      ]) {
        await nav(name).click();
        await page.waitForTimeout(120);
        if (width >= 1024) {
          const alignment = await page.evaluate(() => ({
            nav: document
              .querySelector('.admin-navigation')
              .getBoundingClientRect().top,
            panel: document
              .querySelector('.admin-tab-panel > section')
              .getBoundingClientRect().top,
          }));
          assert(
            Math.abs(alignment.nav - alignment.panel) <= 1,
            `${name} top alignment`,
          );
        }
        const headers = await page
          .locator('.section-heading')
          .evaluateAll((els) =>
            els.map((el) => ({
              right: el.getBoundingClientRect().right,
              action:
                el.children.length > 1
                  ? el.lastElementChild.getBoundingClientRect().right
                  : null,
            })),
          );
        assert(
          headers.every(
            (h) => h.action === null || Math.abs(h.right - h.action) <= 1,
          ),
          `${name} action alignment`,
        );
        await shot(`${theme}-${width}-${name}`);
      }
    }
  providerFail = true;
  await nav('Provider').click();
  await page.getByText('Provider 정보를 불러오지 못했습니다.').waitFor();
  providerFail = false;
  await page.getByRole('button', { name: '새로고침', exact: true }).click();
  await page
    .getByRole('heading', { name: '수정한 연결', exact: true })
    .waitFor();
  await page.getByRole('button', { name: '로그아웃', exact: true }).click();
  await page.waitForURL(origin + '/admin/login');
  await page.getByRole('heading', { name: '관리자 로그인' }).waitFor();
  const afterAdminLogout = requests.filter((r) =>
    r.path.startsWith('/api/admin/'),
  ).length;
  await page.goBack();
  await page.waitForURL(origin + '/admin/login');
  await page.getByRole('heading', { name: '관리자 로그인' }).waitFor();
  assert.equal(await page.locator('.admin-workspace').count(), 0);
  assert.equal(
    requests.filter((r) => r.path.startsWith('/api/admin/')).length,
    afterAdminLogout,
  );
  routeChecks.push('admin logout and back do not reopen admin');
  await page.goto(origin);
  await page.getByRole('heading', { name: '사용자 로그인' }).waitFor();
  guestEnabled = false;
  await page.reload();
  await page.getByRole('heading', { name: '사용자 로그인' }).waitFor();
  assert.equal(await page.locator('#guest-experience').count(), 0);
  assert.equal(
    await page.getByRole('link', { name: '게스트 체험', exact: true }).count(),
    0,
  );
  await page.goto(origin + '/guest');
  await page
    .getByRole('heading', { name: '현재 게스트 체험을 이용할 수 없습니다' })
    .waitFor();
  assert.equal(await page.getByLabel('게스트 코드').count(), 0);
  await page
    .getByRole('link', {
      name: '사용자 로그인으로 돌아가기',
      exact: false,
    })
    .click();
  await page.getByRole('heading', { name: '사용자 로그인' }).waitFor();
  await page.getByLabel('사용자 ID', { exact: true }).fill('member');
  await page.getByLabel('비밀번호', { exact: true }).fill('fixture-password');
  await page.getByRole('button', { name: '로그인', exact: true }).click();
  await page.locator('.user-shell').waitFor();
  assert.equal(await page.locator('.admin-workspace').count(), 0);
  const before = requests.filter((r) =>
    r.path.startsWith('/api/admin/'),
  ).length;
  for (const path of ['/admin', '/admin/login', '/guest']) {
    await page.goto(origin + path);
    await page.waitForURL(origin + '/');
    await page.locator('.user-shell').waitFor();
    assert.equal(await page.locator('.admin-workspace').count(), 0);
  }
  routeChecks.push(
    'user session preserved on admin and guest routes; no admin API',
  );
  await page.reload();
  await page.locator('.user-shell').waitFor();
  assert.equal(
    requests.filter((r) => r.path.startsWith('/api/admin/')).length,
    before,
  );
  guestEnabled = true;
  await page.getByLabel('대화 더보기', { exact: true }).click();
  await page.getByRole('button', { name: '로그아웃', exact: true }).click();
  await page.getByRole('heading', { name: '사용자 로그인' }).waitFor();
  assert.equal(await page.locator('#guest-experience').count(), 0);
  await page.getByRole('link', { name: '게스트 체험', exact: true }).click();
  await page.waitForURL(origin + '/guest');
  await page.getByLabel('게스트 코드').waitFor();
  assert.equal(await page.getByLabel('사용자 ID', { exact: true }).count(), 0);
  await page.goBack();
  await page.getByRole('heading', { name: '사용자 로그인' }).waitFor();
  await page.goto(origin + '/guest');
  await page.reload();
  await page.getByLabel('게스트 코드').fill('invalid-code');
  await page.getByRole('button', { name: '게스트로 체험하기' }).click();
  await page.getByText('게스트 코드를 확인하세요.', { exact: true }).waitFor();
  assert.equal(
    await page.locator('#guest-code').getAttribute('aria-invalid'),
    'true',
  );
  assert.equal(
    await page.locator('#guest-code').getAttribute('aria-describedby'),
    'guest-error',
  );
  assert.equal(
    await page.getByLabel('게스트 코드').inputValue(),
    'invalid-code',
  );
  await page.getByLabel('게스트 코드').fill('limited-code');
  await page.getByRole('button', { name: '게스트로 체험하기' }).click();
  await page
    .getByText('현재 게스트 참가가 많거나 시도 횟수를 초과했습니다.', {
      exact: true,
    })
    .waitFor();
  for (const theme of ['dark', 'light']) {
    await page.evaluate((t) => {
      document.documentElement.dataset.theme = t;
    }, theme);
    for (const width of [320, 390, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      assert(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
      assert.equal(await page.locator('.guest-showcase section').count(), 5);
      assert.equal(
        await page
          .locator('.guest-showcase input, .guest-showcase button')
          .count(),
        0,
      );
      assert.equal(await page.locator('.showcase-preview').count(), 2);
      assert.equal(
        await page.locator('.showcase-feature-grid article').count(),
        6,
      );
      await shot(theme + '-' + width + '-guest-page');
    }
  }
  await page.getByLabel('게스트 코드').fill('fixture-code');
  const expectGuestWorkspace = async () => {
    await page.locator('.user-shell .chat-workspace').waitFor();
    await page.getByLabel('대화 더보기', { exact: true }).click();
    await page
      .locator('.chat-toolbar .workspace-menu-identity')
      .filter({ hasText: '임시 게스트' })
      .waitFor();
    await page.getByLabel('대화 더보기', { exact: true }).press('Escape');
  };
  await page.getByRole('button', { name: '게스트로 체험하기' }).click();
  await expectGuestWorkspace();
  await page.waitForURL(origin + '/');
  await page.goto(origin + '/guest');
  await page.waitForURL(origin + '/');
  await expectGuestWorkspace();
  const beforeGuestAdmin = requests.filter((r) =>
    r.path.startsWith('/api/admin/'),
  ).length;
  for (const path of ['/admin', '/admin/login']) {
    await page.goto(origin + path);
    await page.waitForURL(origin + '/');
    await expectGuestWorkspace();
    assert.equal(await page.locator('.admin-workspace').count(), 0);
  }
  assert.equal(
    requests.filter((r) => r.path.startsWith('/api/admin/')).length,
    beforeGuestAdmin,
  );
  routeChecks.push('guest session preserved on admin routes; no admin API');
  assert.equal(await page.locator('.admin-workspace').count(), 0);
  designAudit.finish();
  assert.deepEqual(errors, []);
  assert.deepEqual(external, []);
  assert.deepEqual(await page.evaluate(() => window.__violations), []);
  if (deployedOrigin) {
    assert(
      productionRequests.some(
        (r) => r.path.startsWith('/_next/static/') && r.path.endsWith('.css'),
      ),
    );
    assert(
      productionRequests.some(
        (r) => r.path.startsWith('/_next/static/') && r.path.endsWith('.js'),
      ),
    );
  }
  await writeFile(
    resolve(output, 'result.json'),
    JSON.stringify(
      {
        passed: true,
        webOrigin: origin,
        apiMode: 'loopback-fixture',
        productionApiRequests: productionRequests.filter((r) =>
          r.path.startsWith('/api/'),
        ).length,
        productionRequests,
        authLayouts,
        routeChecks,
        providerButtonChecks,
        requests: requests.length,
        screenshots: shots.length,
        errors,
        external,
        scenarios: [
          'entry auth error/totp/guest disabled',
          'admin navigation',
          'custom create/manual/diagnostics explicit cost',
          'title save error draft recovery',
          'log dialog Escape',
          'role isolation',
          'responsive light dark 320–1440',
        ],
      },
      null,
      2,
    ),
  );
  console.log(
    'N11 browser passed',
    shots.length,
    'screenshots',
    requests.length,
    'HTTP requests',
  );
} catch (error) {
  await page
    ?.screenshot({ path: resolve(output, 'failure.png'), fullPage: true })
    .catch(() => {});
  await writeFile(
    resolve(output, 'failure.json'),
    JSON.stringify(
      { message: error.message, errors, requests: requests.slice(-15) },
      null,
      2,
    ),
  );
  throw error;
} finally {
  await browser?.close();
  gateway.closeAllConnections();
  await new Promise((done) => gateway.close(() => done()));
  next?.kill();
  await writeFile(resolve(output, 'next.log'), serverLog);
}
