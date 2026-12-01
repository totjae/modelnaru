import { installDesignAudit } from './design-system-audit.mjs';
// R3 browser acceptance: built Web with loopback fixture only, no Provider calls.
import assert from 'node:assert/strict';
import { createServer, request as httpRequest } from 'node:http';
import { request as httpsRequest } from 'node:https';
import { spawn } from 'node:child_process';
import { mkdir, writeFile, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const { chromium } = await import(
  pathToFileURL(process.env.MODELNARU_BROWSER_MODULE).href
);
const deployedOrigin = process.env.MODELNARU_WEB_ORIGIN;
assert(!deployedOrigin || deployedOrigin === 'https://chat.mihoservice.xyz');
const productionRequests = [];
const root = resolve(import.meta.dirname, '../../..'),
  output = resolve(
    root,
    deployedOrigin ? 'tmp/r3-browser-deployed' : 'tmp/r3-browser',
  );
await mkdir(output, { recursive: true });
const listen = (s) =>
  new Promise((r) => s.listen(0, '127.0.0.1', () => r(s.address().port)));
const spare = createServer(),
  nextPort = await listen(spare);
await new Promise((r) => spare.close(r));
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
let log = '';
next?.stdout.on('data', (p) => (log += p));
next?.stderr.on('data', (p) => (log += p));
const fields = [
  {
    key: 'maxOutputTokens',
    minimum: 1,
    maximum: 131072,
    type: 'integer',
    step: 1,
  },
  {
    key: 'outputTokenParameter',
    type: 'select',
    options: ['auto', 'max_tokens', 'max_completion_tokens'],
  },
  { key: 'temperature', minimum: 0, maximum: 2, type: 'number', step: 0.01 },
  { key: 'reasoningEffort', type: 'select', options: ['none', 'low', 'high'] },
];
const models = [
  {
    id: 'model',
    modelId: 'fixture',
    connectionName: '검증 모델',
    templateId: 'openai',
    supportsWebSearch: false,
    supportsImageInput: false,
    parameterPolicy: { profile: 'openai', fields },
  },
];
const msg = (id, role, content, parentMessageId = null, branchId = 'root') => ({
  id,
  role,
  content,
  parentMessageId,
  branchId,
  modelIdSnapshot: 'fixture',
  providerModelId: 'model',
  attachments: [],
  sequenceNumber: role === 'user' ? 1 : 2,
  status: 'completed',
  errorCode: null,
  jobId: null,
});
const question = msg('q', 'user', '안녕'),
  original = msg('a', 'assistant', '기존 답변입니다.', 'q');
const fixtureCitations = {
  sources: [
    {
      url: 'https://example.test/source',
      title: '한글 출처 <script>literal</script>',
      provider: 'openai',
    },
  ],
  truncated: false,
};
original.citations = fixtureCitations;
const conv = {
  id: 'chat',
  title: 'R3 검증',
  activeBranchId: 'root',
  defaultProviderModelId: 'model',
  settingsRevision: '1',
  isPinned: false,
  titleSource: 'manual',
  titleStatus: 'none',
  activeJob: null,
  contextTokenLimit: 100000,
  imageTokenEstimate: 4096,
  generationParameters: {},
  historyMessageLimit: 0,
  requestTraceLimit: 0,
  responseTimeoutSeconds: 120,
  systemPrompt: '',
  webSearchEnabled: false,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  messageCount: 2,
  messages: [question, original],
  messagePage: { hasMore: false, nextBeforeSequence: null },
  branches: [
    {
      id: 'root',
      isSelectable: true,
      messages: [original],
      parentBranchId: null,
      forkedFromMessageId: null,
    },
  ],
};
let editFail = false,
  deleteFail = false;
let reasoningSaveFail = false;
let previewGate = null;
let failAppliedRead = false;
let templateConflict = false;
let exportFail = false;
const longTemplatePrompt =
  '두 번째 미리보기\n' +
  '긴 시스템 프롬프트를 생략 없이 확인합니다.\n'.repeat(100);
let role = 'user',
  starts = 0,
  job,
  previewCalls = 0,
  previewExcluded = ['topK'],
  applyCalls = 0,
  templates = [
    {
      id: 'template',
      version: '1',
      name: '권한 예외 템플릿',
      description: '사용 불가 권장 모델',
      isEnabled: true,
      providerModelId: null,
      modelUnavailable: true,
      settings: {
        systemPrompt: '템플릿 프롬프트',
        generationParameters: { maxOutputTokens: 16384 },
      },
    },
  ];
const listeners = new Set(),
  errors = [],
  requests = [],
  external = [];
const json = (res, data, status = 200) => {
  res.writeHead(status, {
    'Content-Type': 'application/json',
    'Cache-Control': 'no-store',
  });
  res.end(JSON.stringify(data));
};
function terminal(status) {
  job.status = status;
  job.revision = String(Number(job.revision) + 1);
  job.content = status === 'completed' ? '새로운 답변입니다.' : '부분 답변';
  job.errorCode = status === 'completed' ? null : 'CHAT_CANCELLED';
  const branch = conv.branches.find((b) => b.id === job.branchId);
  Object.assign(branch.messages[0], {
    content: job.content,
    status,
    errorCode: job.errorCode,
    citations: job.citations,
  });
  if (status === 'completed') {
    conv.activeBranchId = branch.id;
    conv.messages = [question, branch.messages[0]];
    branch.isSelectable = true;
  }
  conv.activeJob = null;
  for (const res of listeners) {
    res.write(
      `id: ${job.revision}\nevent: terminal\ndata: ${JSON.stringify({ revision: job.revision, text: job.content, status, errorCode: job.errorCode })}\n\n`,
    );
    res.end();
  }
  listeners.clear();
}
const server = createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (!url.pathname.startsWith('/api/')) {
    if (deployedOrigin && !['GET', 'HEAD'].includes(req.method))
      return json(res, {}, 405);
    const target = new URL(deployedOrigin || `http://127.0.0.1:${nextPort}`);
    const headers = { ...req.headers, host: target.host };
    if (deployedOrigin) {
      delete headers.cookie;
      delete headers.authorization;
      productionRequests.push({ path: url.pathname, method: req.method });
    }
    const upstream = (deployedOrigin ? httpsRequest : httpRequest)(
      {
        hostname: target.hostname,
        port: target.port || 443,
        path: url.pathname + url.search,
        method: req.method,
        headers,
      },
      (r) => {
        res.writeHead(r.statusCode, r.headers);
        r.pipe(res);
      },
    );
    upstream.on('error', () => {
      res.writeHead(502);
      res.end();
    });
    req.pipe(upstream);
    return;
  }
  let raw = '';
  for await (const chunk of req) raw += chunk;
  const body = raw ? JSON.parse(raw) : {};
  requests.push({ path: url.pathname, method: req.method, body });
  if (url.pathname === '/api/admin/usage')
    return json(res, {
      period: '1d',
      generatedAt: new Date().toISOString(),
      since: new Date().toISOString(),
      byModel: [],
      byUser: [],
      recent: [],
      totals: {
        requestCount: 0,
        totalTokens: 0,
        inputTokens: 0,
        outputTokens: 0,
        activeModels: 0,
        activeUsers: 0,
        pendingRequests: 0,
        cancelledRequests: 0,
        completedRequests: 0,
        failedRequests: 0,
      },
    });
  if (url.pathname === '/api/auth/session')
    return json(res, {
      principal: {
        type: role,
        id: 'fixture',
        username: '검증 사용자',
        displayName: null,
      },
    });
  if (url.pathname === '/api/auth/guest/status')
    return json(res, { enabled: true });
  if (url.pathname === '/api/conversations/chat/export') {
    if (exportFail)
      return json(res, { error: { code: 'CHAT_EXPORT_BUSY' } }, 503);
    const format = url.searchParams.get('format'),
      include = url.searchParams.get('includeSystemPrompt') === 'true';
    if (conv.activeJob)
      return json(res, { error: { code: 'CHAT_CONVERSATION_BUSY' } }, 409);
    res.setHeader(
      'Content-Type',
      format === 'json' ? 'application/json' : 'text/markdown; charset=utf-8',
    );
    res.setHeader(
      'Content-Disposition',
      `attachment; filename*=UTF-8''${encodeURIComponent('modelnaru-한글.' + (format === 'json' ? 'json' : 'md'))}`,
    );
    res.end(
      format === 'json'
        ? JSON.stringify({
            conversation: {
              title: '한글',
              ...(include ? { systemPrompt: 'private fixture prompt' } : {}),
            },
            messages: Array.from({ length: 120 }, (_, i) => ({
              role: i % 2 ? 'assistant' : 'user',
              content: `export ${i}`,
              citations: fixtureCitations,
            })),
          })
        : '# 한글\n\n> export all 120' +
            (include
              ? '\n\n## 시스템 프롬프트\n\n> private fixture prompt'
              : ''),
    );
    return;
  }
  if (url.pathname === '/api/chat-search') {
    const query = url.searchParams.get('query');
    if (query === '없음') return json(res, { results: [], nextCursor: null });
    if (query === '오류')
      return json(res, { error: { code: 'CHAT_SEARCH_BUSY' } }, 503);
    const second = !!url.searchParams.get('cursor');
    return json(res, {
      results: [
        {
          conversationId: 'chat',
          title: 'R3 검증',
          messageId: second ? 'result2' : 'old-result',
          branchId: 'root',
          role: 'user',
          status: 'completed',
          modelIdSnapshot: null,
          createdAt: '2026-11-26T00:00:00Z',
          snippet: second
            ? '이전 페이지 검색 결과'
            : '한국어 %_ 검색 결과 <script>plain</script>',
        },
      ],
      nextCursor: second ? null : 'fixture-cursor',
    });
  }
  if (url.pathname.startsWith('/api/chat-search/conversations/'))
    return json(res, {
      conversationId: 'chat',
      title: 'R3 검증',
      targetMessageId: 'old-result',
      messages: [
        {
          id: 'old-result',
          role: 'user',
          status: 'completed',
          modelIdSnapshot: null,
          createdAt: '2026-11-26T00:00:00Z',
          content: '50개 이전 페이지의 원문입니다. 한국어 %_ 검색 결과',
          truncated: false,
        },
      ],
    });
  if (url.pathname === '/api/access/models') return json(res, { models });
  if (url.pathname === '/api/conversations')
    return json(res, { conversations: [conv], nextCursor: null });
  if (url.pathname.includes('/files/')) return json(res, { attachments: [] });
  if (url.pathname === '/api/chat-templates')
    return json(res, { templates: templates.filter((t) => t.isEnabled) });
  if (url.pathname === '/api/admin/provider-connections')
    return json(res, {
      connections: [
        {
          name: '검증 모델',
          isEnabled: true,
          status: 'ready',
          models: [
            {
              id: 'model',
              modelId: 'fixture',
              isEnabled: true,
              isAvailable: true,
            },
          ],
        },
      ],
    });
  if (url.pathname === '/api/admin/chat-templates' && req.method === 'GET')
    return json(res, { templates, parameterFields: fields });
  if (url.pathname.startsWith('/api/admin/chat-templates')) {
    const id = url.pathname.split('/')[4];
    if (req.method === 'DELETE') {
      templates = templates.filter((t) => t.id !== id);
      return json(res, { deleted: true });
    }
    const saved = {
      ...body,
      id: id ?? `t-${templates.length + 1}`,
      version: String(Number(body.version ?? 0) + 1),
    };
    templates = [...templates.filter((t) => t.id !== saved.id), saved];
    return json(res, saved);
  }
  if (url.pathname.endsWith('/template-preview')) {
    previewCalls++;
    const gate = previewGate;
    previewGate = null;
    if (gate) await gate;
    return json(res, {
      settings: {
        systemPrompt:
          body.templateId === 'other-template'
            ? longTemplatePrompt
            : '템플릿 프롬프트',
        historyMessageLimit: 0,
        contextTokenLimit: 100000,
        responseTimeoutSeconds: 120,
        requestTraceLimit: 0,
        webSearchEnabled: false,
        generationParameters: { maxOutputTokens: 16384 },
        defaultProviderModelId: body.providerModelId,
      },
      excluded: previewExcluded,
      previewToken: 'a'.repeat(64),
    });
  }
  if (url.pathname.endsWith('/template-apply')) {
    if (templateConflict) {
      templateConflict = false;
      conv.settingsRevision = String(Number(conv.settingsRevision) + 1);
      return json(res, { error: { code: 'SETTINGS_CONFLICT' } }, 409);
    }
    applyCalls++;
    conv.systemPrompt = '템플릿 프롬프트';
    conv.generationParameters = { maxOutputTokens: 16384 };
    conv.settingsRevision = String(Number(conv.settingsRevision) + 1);
    return json(res, conv);
  }
  if (url.pathname === '/api/conversations/chat') {
    if (req.method === 'GET' && failAppliedRead) {
      failAppliedRead = false;
      return json(res, { error: { code: 'TEST_READ_FAILED' } }, 500);
    }
    if (req.method === 'PATCH') {
      if (reasoningSaveFail)
        return json(res, { error: { code: 'CHAT_INPUT_INVALID' } }, 400);
      Object.assign(conv, body);
      conv.settingsRevision = String(Number(conv.settingsRevision) + 1);
    }
    return json(res, conv);
  }
  if (url.pathname.endsWith('/edit-jobs')) {
    if (editFail)
      return json(res, { error: { code: 'CHAT_MESSAGE_EDIT_INVALID' } }, 409);
    const edited = msg('edited-q', 'user', body.content, null, 'edited-branch'),
      answer = msg(
        'edited-a',
        'assistant',
        '수정된 질문의 답변',
        'edited-q',
        'edited-branch',
      );
    conv.messages = [edited, answer];
    conv.activeBranchId = 'edited-branch';
    conv.settingsRevision = String(Number(conv.settingsRevision) + 1);
    conv.branches = [
      {
        id: 'edited-branch',
        isSelectable: true,
        parentBranchId: 'root',
        forkedFromMessageId: 'q',
        messages: [answer],
      },
    ];
    return json(
      res,
      {
        job: {
          id: 'edit-job',
          kind: 'turn',
          conversationId: 'chat',
          branchId: 'edited-branch',
          userMessageId: 'edited-q',
          assistantMessageId: 'edited-a',
          status: 'completed',
          revision: '1',
          content: answer.content,
          errorCode: null,
        },
      },
      202,
    );
  }
  if (
    req.method === 'DELETE' &&
    url.pathname.startsWith('/api/conversations/chat/messages/')
  ) {
    if (deleteFail)
      return json(res, { error: { code: 'CHAT_CONVERSATION_BUSY' } }, 409);
    conv.messages = [];
    conv.activeBranchId = 'deleted-branch';
    conv.branches = [
      { id: 'deleted-branch', isSelectable: true, messages: [] },
    ];
    conv.settingsRevision = String(Number(conv.settingsRevision) + 1);
    res.writeHead(204);
    res.end();
    return;
  }
  if (url.pathname.endsWith('/regeneration-jobs')) {
    starts++;
    const branchId = `branch-${starts}`;
    job = {
      id: `job-${starts}`,
      kind: 'regenerate',
      conversationId: 'chat',
      assistantMessageId: `answer-${starts}`,
      userMessageId: null,
      branchId,
      revision: '1',
      status: 'pending',
      content: '',
      errorCode: null,
    };
    const answer = {
      ...msg(job.assistantMessageId, 'assistant', '', 'q', branchId),
      status: 'pending',
      jobId: job.id,
    };
    conv.branches.push({
      id: branchId,
      isSelectable: false,
      messages: [answer],
      parentBranchId: conv.activeBranchId,
      forkedFromMessageId: conv.messages.at(-1).id,
    });
    conv.activeJob = job;
    return json(res, { job }, 202);
  }
  if (url.pathname.endsWith('/events')) {
    res.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-store',
    });
    res.write(
      `id: ${job.revision}\nevent: snapshot\ndata: ${JSON.stringify({ jobId: job.id, revision: job.revision, status: job.status })}\n\n`,
    );
    listeners.add(res);
    res.on('close', () => listeners.delete(res));
    return;
  }
  if (url.pathname.endsWith('/cancel')) {
    terminal('cancelled');
    return json(res, {});
  }
  if (url.pathname.includes('/jobs/')) return json(res, { job });
  if (url.pathname.endsWith('/active')) {
    const branch = conv.branches.find(
      (b) => b.id === url.pathname.split('/')[5],
    );
    conv.activeBranchId = branch.id;
    conv.messages = [question, branch.messages[0]];
    conv.settingsRevision = String(Number(conv.settingsRevision) + 1);
    return json(res, conv);
  }
  return json(res, {});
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
  const fixtureOrigin = `http://127.0.0.1:${await listen(server)}`;
  // Keep SSE directly connected to the fixture; route.fetch buffers until EOF.
  // Only page/assets are proxied from the deployed Web, with no credentials.
  const origin = fixtureOrigin;
  browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
    serviceWorkers: 'block',
  });
  if (deployedOrigin) {
    await context.route('**/*', async (route) => {
      const url = new URL(route.request().url());
      if (url.origin !== fixtureOrigin) {
        external.push(url.origin);
        return route.abort();
      }
      return route.continue();
    });
  }
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await context.addCookies([
    { name: 'modelnaru_csrf', value: 'fixture', url: origin },
  ]);
  page = await context.newPage();
  const designAudit = installDesignAudit(page, output);
  page.setDefaultTimeout(15000);
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('request', (r) => {
    if (!r.url().startsWith(origin) && !r.url().startsWith('data:'))
      external.push(r.url());
  });
  await page.goto(origin);
  await page.getByText('기존 답변입니다.', { exact: true }).waitFor();
  assert.equal(await page.locator('.user-header').count(), 0);
  assert.equal(await page.locator('.job-status').innerText(), '');
  assert.equal(
    await page
      .locator('.job-status')
      .evaluate((el) => el.getBoundingClientRect().height),
    0,
  );
  const moreMenu = page.locator('.chat-toolbar .workspace-menu');
  const moreTrigger = page.getByLabel('대화 더보기', { exact: true });
  const accountTrigger = page.getByLabel('계정 메뉴', { exact: true });
  await accountTrigger.click();
  await page
    .locator('.workspace-menu[open]')
    .getByLabel('화면 테마', { exact: true })
    .selectOption('dark');
  await page
    .locator('.workspace-menu[open]')
    .getByLabel('화면 테마', { exact: true })
    .press('Escape');
  assert.equal(
    await accountTrigger.evaluate((el) => el === document.activeElement),
    true,
  );
  await moreTrigger.press('Enter');
  assert.equal(
    await page
      .locator('.workspace-menu[open]')
      .getByLabel('화면 테마', { exact: true })
      .inputValue(),
    'dark',
  );
  await page
    .locator('.workspace-menu[open]')
    .getByLabel('화면 테마', { exact: true })
    .selectOption('light');
  await page.getByRole('button', { name: '내보내기', exact: true }).click();
  const menuExport = page.getByRole('dialog', { name: '대화 내보내기' });
  await menuExport.waitFor();
  await menuExport.press('Escape');
  assert.equal(
    await page
      .getByRole('button', { name: '내보내기', exact: true })
      .evaluate((el) => el === document.activeElement),
    true,
  );
  await page
    .getByRole('button', { name: '내보내기', exact: true })
    .press('Escape');
  assert.equal(
    await moreTrigger.evaluate((el) => el === document.activeElement),
    true,
  );
  assert.equal(await moreMenu.getAttribute('open'), null);
  await moreTrigger.click();
  await page.locator('.composer textarea').click();
  assert.equal(await moreMenu.getAttribute('open'), null);
  await accountTrigger.click();
  assert.equal(
    await page
      .locator('.workspace-menu[open]')
      .getByLabel('화면 테마', { exact: true })
      .inputValue(),
    'light',
  );
  await accountTrigger.press('Escape');
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.waitForFunction(
    () =>
      Math.abs(
        document.querySelector('.chat-workspace').getBoundingClientRect()
          .bottom - innerHeight,
      ) <= 1,
  );
  const workspaceLayout = await page.evaluate(() =>
    Object.fromEntries(
      [
        '.chat-toolbar',
        '.message-list',
        '.job-status',
        '.composer',
        '.composer textarea',
      ].map((selector) => {
        const r = document.querySelector(selector).getBoundingClientRect();
        return [selector, { top: r.top, height: r.height, bottom: r.bottom }];
      }),
    ),
  );
  await writeFile(
    resolve(output, 'workspace-layout.json'),
    JSON.stringify(workspaceLayout, null, 2),
  );
  for (const theme of ['light', 'dark']) {
    await page.evaluate((value) => {
      document.documentElement.dataset.theme = value;
    }, theme);
    await page.screenshot({
      path: resolve(output, `conversation-layout-${theme}.png`),
      fullPage: true,
    });
  }
  await page.setViewportSize({ width: 320, height: 420 });
  await moreTrigger.click();
  assert(
    await moreMenu.locator('.workspace-menu-panel').evaluate((el) => {
      const r = el.getBoundingClientRect();
      return (
        r.top >= 0 &&
        r.bottom <= innerHeight &&
        r.left >= 11 &&
        r.right <= innerWidth - 11
      );
    }),
  );
  await moreTrigger.press('Escape');
  await page.getByRole('button', { name: '대화 목록', exact: true }).click();
  await accountTrigger.click();
  assert(
    await page
      .locator('.workspace-account-menu .workspace-menu-panel')
      .evaluate((el) => {
        const r = el.getBoundingClientRect();
        return (
          r.top >= 0 &&
          r.bottom <= innerHeight &&
          r.left >= 11 &&
          r.right <= innerWidth - 11
        );
      }),
  );
  await page.screenshot({
    path: resolve(output, 'account-menu-short-mobile.png'),
    fullPage: true,
  });
  await accountTrigger.press('Escape');
  await page
    .getByRole('button', { name: '대화로 돌아가기', exact: true })
    .click();
  const card = page.locator('.chat-message.assistant');
  for (const theme of ['light', 'dark']) {
    await page.evaluate((value) => {
      document.documentElement.dataset.theme = value;
    }, theme);
    for (const width of [320, 390, 767, 768, 1023, 1024, 1440]) {
      await page.setViewportSize({ width, height: 1000 });
      await page.evaluate(
        () =>
          new Promise((resolve) =>
            requestAnimationFrame(() => requestAnimationFrame(resolve)),
          ),
      );
      await card.waitFor({ state: 'visible' });
      const layout = await page.evaluate(() => {
        const header = document
          .querySelector('.chat-toolbar')
          .getBoundingClientRect();
        const input = document
          .querySelector('.composer textarea')
          .getBoundingClientRect();
        return { top: header.top, height: header.height, input: input.height };
      });
      assert.equal(layout.top, 0);
      assert.equal(layout.height, 56);
      assert.equal(layout.input, 56);
      await moreTrigger.click();
      assert(
        await moreMenu.locator('.workspace-menu-panel').evaluate((el) => {
          const r = el.getBoundingClientRect();
          return (
            r.left >= 11 &&
            r.right <= innerWidth - 11 &&
            r.bottom <= innerHeight
          );
        }),
      );
      assert.equal(
        await page
          .getByRole('button', { name: '로그아웃', exact: true })
          .isVisible(),
        true,
      );
      if ([320, 1440].includes(width))
        await page.screenshot({
          path: resolve(output, `workspace-menu-${theme}-${width}.png`),
          fullPage: true,
        });
      await moreTrigger.press('Escape');
      assert(
        await page.locator('.chat-message').evaluateAll((nodes) =>
          nodes.every((node) => {
            const copy = node
              .querySelector('.message-copy .message-copy-button')
              .getBoundingClientRect();
            const rect = node.getBoundingClientRect();
            const css = getComputedStyle(node);
            return (
              Math.abs(
                copy.right -
                  (rect.right -
                    parseFloat(css.paddingRight) -
                    parseFloat(css.borderRightWidth)),
              ) < 1
            );
          }),
        ),
      );
      assert(
        await page.locator('.chat-message.user').evaluate((node) => {
          const bubble = node
              .querySelector('.message-bubble')
              .getBoundingClientRect(),
            row = node
              .querySelector('.user-message-actions')
              .getBoundingClientRect();
          const buttons = [
            ...node.querySelectorAll('.user-message-actions button'),
          ].map((b) => b.getBoundingClientRect());
          return (
            row.top >= bubble.bottom &&
            bubble.width >= 140 &&
            bubble.left <= buttons[0].left + 1 &&
            Math.abs(row.right - bubble.right) < 1 &&
            buttons.length === 3 &&
            buttons.every((b) => b.width >= 44 && b.height >= 44) &&
            buttons[2].left > buttons[1].left &&
            buttons[1].left > buttons[0].left
          );
        }),
      );
      assert(
        await card.evaluate((node) => {
          const copy = node
            .querySelector('.message-copy-button')
            .getBoundingClientRect();
          const nav = node
            .querySelector('.response-navigation')
            .getBoundingClientRect();
          const retry = node
            .querySelector('.regenerate-button')
            .getBoundingClientRect();
          return (
            nav.top > copy.bottom &&
            Math.abs(retry.right - copy.right) < 1 &&
            retry.left - nav.right <= 13 &&
            Math.abs(nav.top - retry.top) < 1
          );
        }),
      );
      assert(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
      assert(
        await page.locator('.composer-model-controls').evaluate((el) => {
          const picker = el
              .querySelector('.model-picker')
              .getBoundingClientRect(),
            reasoning = el
              .querySelector('.reasoning-trigger')
              .getBoundingClientRect();
          return (
            reasoning.left >= picker.right &&
            reasoning.right <= innerWidth &&
            Math.abs(reasoning.top - picker.top) < 1
          );
        }),
      );
      if (theme === 'dark' && [320, 1440].includes(width))
        await page.screenshot({
          path: resolve(output, `actions-${width}.png`),
          fullPage: true,
        });
    }
  }
  await page.evaluate(() => {
    document.documentElement.dataset.theme = 'light';
  });
  const compareButton = page.getByRole('button', {
    name: '두 모델 비교',
    exact: true,
  });
  assert.equal(await compareButton.locator('svg').count(), 1);
  assert.equal(await compareButton.innerText(), '');
  const trigger = page.locator('.composer .reasoning-trigger');
  const reasoningDialog = page.getByRole('region', {
    name: '추론 설정',
    exact: true,
  });
  const composerBeforePanel = await page.locator('.composer').boundingBox();
  await page.locator('.composer .model-picker-trigger').click();
  await trigger.click();
  assert(
    await page.getByRole('region', { name: '모델 검색과 즐겨찾기' }).isHidden(),
  );
  const compactBounds = await reasoningDialog.boundingBox();
  assert.equal(compactBounds.width, 400);
  assert(compactBounds.height <= 360);
  assert.deepEqual(
    await page.locator('.composer').boundingBox(),
    composerBeforePanel,
  );
  const defaultGauge = reasoningDialog.getByRole('slider', { name: '추론량' });
  assert(
    await reasoningDialog.locator('.reasoning-mode label').evaluateAll(
      (labels) =>
        labels.length === 2 &&
        labels.every((label) => {
          const r = label.getBoundingClientRect();
          const surface = label.querySelector('span').getBoundingClientRect();
          return Math.abs(surface.width - r.width) < 1 && surface.height >= 44;
        }),
    ),
  );
  await defaultGauge.focus();
  await defaultGauge.press('End');
  await page.getByRole('textbox', { name: '메시지', exact: true }).click();
  await reasoningDialog.waitFor({ state: 'detached' });
  assert.match(await trigger.getAttribute('aria-label'), /미적용/);
  await trigger.click();
  assert.equal(await defaultGauge.getAttribute('aria-valuetext'), '높음');
  assert.equal(
    await page.getByRole('dialog', { name: '추론 설정', exact: true }).count(),
    0,
  );
  const beforeFold = requests.length;
  await reasoningDialog.press('Escape');
  await reasoningDialog.waitFor({ state: 'detached' });
  assert.match(await trigger.getAttribute('aria-label'), /미적용/);
  await trigger.click();
  assert.equal(await defaultGauge.getAttribute('aria-valuetext'), '높음');
  assert.equal(requests.length, beforeFold);
  assert(
    await page
      .getByRole('button', { name: '보내기', exact: true })
      .isDisabled(),
  );
  reasoningSaveFail = true;
  await reasoningDialog
    .getByRole('button', { name: '적용', exact: true })
    .click();
  await reasoningDialog.getByRole('alert').waitFor();
  assert.equal(await defaultGauge.getAttribute('aria-valuetext'), '높음');
  assert.equal(conv.generationParameters.reasoningEffort, undefined);
  reasoningSaveFail = false;
  await reasoningDialog
    .getByRole('button', { name: '적용', exact: true })
    .click();
  await reasoningDialog.waitFor({ state: 'detached' });
  assert.equal(conv.generationParameters.reasoningEffort, 'high');
  const checkCommonWidth = async (panel) => {
    await page.evaluate(
      () =>
        new Promise((done) =>
          requestAnimationFrame(() => requestAnimationFrame(done)),
        ),
    );
    assert(
      await panel.evaluate((el) => {
        const r = el.getBoundingClientRect();
        return (
          r.width <= 400 &&
          r.left >= 11 &&
          r.right <= innerWidth - 11 &&
          (innerWidth < 424
            ? Math.abs(r.width - (innerWidth - 24)) <= 1
            : true) &&
          (innerWidth >= 1440 ? Math.abs(r.width - 400) <= 1 : true)
        );
      }),
    );
  };
  for (const theme of ['light', 'dark']) {
    await page.evaluate((v) => {
      document.documentElement.dataset.theme = v;
    }, theme);
    for (const width of [320, 390, 424, 767, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.locator('.composer .model-picker-trigger').click();
      const modelMenu = page.getByRole('region', {
        name: '모델 검색과 즐겨찾기',
      });
      await checkCommonWidth(modelMenu);
      await modelMenu
        .getByLabel('모델 검색', { exact: true })
        .fill('unmatched-model');
      await modelMenu
        .getByText('조건에 맞는 허용 모델이 없습니다.', { exact: true })
        .waitFor();
      await modelMenu.getByLabel('모델 검색', { exact: true }).fill('');
      assert.equal(
        await modelMenu
          .locator('.model-favorite-toggle svg')
          .getAttribute('stroke-width'),
        '1.6',
      );
      if ([320, 1440].includes(width))
        await page.screenshot({
          path: resolve(output, `model-menu-${theme}-${width}.png`),
          fullPage: true,
        });
      await modelMenu
        .getByRole('button', { name: '닫기', exact: true })
        .click();
    }
  }
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const viewport of [
    { width: 320, height: 480 },
    { width: 390, height: 420 },
    { width: 1440, height: 480 },
  ]) {
    await page.setViewportSize(viewport);
    await page.locator('.composer .model-picker-trigger').click();
    const menu = page.getByRole('region', { name: '모델 검색과 즐겨찾기' });
    await menu.getByLabel('모델 검색', { exact: true }).focus();
    await page.keyboard.press('Tab');
    await page.evaluate(
      () => new Promise((resolve) => requestAnimationFrame(resolve)),
    );
    assert.deepEqual(
      await menu.getByLabel('Provider 필터').evaluate((el) => {
        const css = getComputedStyle(el);
        return {
          active: document.activeElement === el,
          visible: el.matches(':focus-visible'),
          width: css.outlineWidth,
          offset: css.outlineOffset,
        };
      }),
      { active: true, visible: true, width: '2px', offset: '2px' },
    );
    assert(
      await menu.evaluate((el) => {
        const r = el.getBoundingClientRect();
        return (
          r.top >= 0 &&
          r.bottom <= innerHeight &&
          r.left >= 0 &&
          r.right <= innerWidth
        );
      }),
    );
    const close = menu.getByRole('button', { name: '닫기', exact: true });
    await close.scrollIntoViewIfNeeded();
    await page.screenshot({
      path: resolve(output, `model-menu-short-${viewport.width}.png`),
      fullPage: true,
    });
    await close.click();
    await trigger.click();
    const apply = reasoningDialog.getByRole('button', {
      name: '적용',
      exact: true,
    });
    await apply.scrollIntoViewIfNeeded();
    assert(
      await apply.evaluate((el) => {
        const r = el.getBoundingClientRect();
        return r.top >= 0 && r.bottom <= innerHeight;
      }),
    );
    assert(
      await page.evaluate(() =>
        [...document.querySelectorAll('body *')]
          .filter((el) => el.checkVisibility({ checkVisibilityCSS: true }))
          .every((el) => {
            const css = getComputedStyle(el);
            return (
              css.transitionDuration
                .split(',')
                .every((t) => parseFloat(t) <= 0.00001) &&
              css.animationDuration
                .split(',')
                .every((t) => parseFloat(t) <= 0.00001) &&
              css.scrollBehavior === 'auto'
            );
          }),
      ),
    );
    await page.screenshot({
      path: resolve(output, `reasoning-short-${viewport.width}.png`),
      fullPage: true,
    });
    await reasoningDialog.press('Escape');
    assert(await trigger.evaluate((el) => document.activeElement === el));
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
  }
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.setViewportSize({ width: 1440, height: 1000 });
  const savedDefaults = structuredClone(conv.generationParameters);
  await trigger.click();
  await reasoningDialog
    .getByRole('radio', { name: '커스텀', exact: true })
    .check();
  const gauge = reasoningDialog.getByRole('slider', { name: '추론량' });
  await gauge.focus();
  await gauge.press('End');
  assert.equal(await gauge.getAttribute('aria-valuetext'), '최대');
  await gauge.press('Home');
  assert.equal(await gauge.getAttribute('aria-valuetext'), '끄기');
  await gauge.press('ArrowRight');
  assert.equal(await gauge.getAttribute('aria-valuetext'), '최소');
  for (const theme of ['light', 'dark']) {
    await page.evaluate((v) => {
      document.documentElement.dataset.theme = v;
    }, theme);
    for (const width of [320, 390, 424, 767, 768, 1023, 1024, 1440]) {
      await page.setViewportSize({ width, height: 1000 });
      await checkCommonWidth(reasoningDialog);
      assert(
        await reasoningDialog.evaluate(
          (el) => el.scrollWidth <= el.clientWidth + 1,
        ),
      );
      if ([320, 1440].includes(width))
        await page.screenshot({
          path: resolve(output, `reasoning-${theme}-${width}.png`),
          fullPage: true,
        });
    }
  }
  await reasoningDialog
    .getByRole('button', { name: '적용', exact: true })
    .click();
  await reasoningDialog.waitFor({ state: 'detached' });
  assert.equal(
    await trigger.evaluate((el) => document.activeElement === el),
    true,
  );
  assert.deepEqual(conv.generationParameters, savedDefaults);
  await trigger.click();
  await reasoningDialog.getByText('고급 설정', { exact: true }).click();
  const directEffort = reasoningDialog.getByLabel('직접 전송할 추론값', {
    exact: true,
  });
  assert.equal(
    await reasoningDialog
      .getByLabel('출력 한도 전송 방식', { exact: true })
      .count(),
    0,
  );
  await directEffort.fill('bad value');
  await reasoningDialog
    .getByRole('button', { name: '적용', exact: true })
    .click();
  await reasoningDialog
    .getByRole('alert')
    .filter({ hasText: '1~64자' })
    .waitFor();
  await directEffort.fill('a'.repeat(64));
  await page.setViewportSize({ width: 320, height: 600 });
  assert(
    await reasoningDialog.evaluate((el) => el.scrollWidth <= el.clientWidth),
  );
  await directEffort.fill('ultra');
  assert(await gauge.isDisabled());
  for (const theme of ['light', 'dark']) {
    await page.evaluate((v) => {
      document.documentElement.dataset.theme = v;
    }, theme);
    for (const width of [320, 1440]) {
      await page.setViewportSize({ width, height: 800 });
      await page.screenshot({
        path: resolve(output, `reasoning-direct-${theme}-${width}.png`),
        fullPage: true,
      });
    }
  }
  await reasoningDialog.press('Escape');
  assert(
    await page
      .getByRole('button', { name: '보내기', exact: true })
      .isDisabled(),
  );
  await trigger.click();
  assert.equal(await directEffort.inputValue(), 'ultra');
  await reasoningDialog
    .getByRole('button', { name: '적용', exact: true })
    .click();
  assert.match(await trigger.getAttribute('aria-label'), /ultra/);
  await trigger.click();
  assert.equal(await directEffort.inputValue(), 'ultra');
  await directEffort.fill('');
  assert.equal(await gauge.isDisabled(), false);
  assert.equal(await gauge.getAttribute('aria-valuetext'), '최소');
  await reasoningDialog
    .getByRole('button', { name: '취소', exact: true })
    .click();
  assert.match(await trigger.getAttribute('aria-label'), /ultra/);
  await trigger.click();
  assert.equal(
    await reasoningDialog
      .getByRole('radio', { name: '커스텀', exact: true })
      .isChecked(),
    true,
  );
  await reasoningDialog.press('Escape');
  await reasoningDialog.waitFor({ state: 'detached' });
  await page.reload({ waitUntil: 'domcontentloaded' });
  await trigger.waitFor();
  assert.match(await trigger.getAttribute('aria-label'), /디폴트/);
  assert.deepEqual(conv.generationParameters, savedDefaults);
  await card.getByRole('button', { name: '메시지 복사' }).hover();
  await card.getByRole('button', { name: '메시지 복사' }).click();
  await card.getByRole('button', { name: '복사 완료' }).waitFor();
  assert.equal(
    await page.evaluate(() => navigator.clipboard.readText()),
    '기존 답변입니다.',
  );
  await page.evaluate(() => {
    navigator.clipboard.writeText = async () => {
      throw new Error('fixture clipboard denied');
    };
  });
  await card.getByRole('button', { name: '복사 완료' }).focus();
  await page.keyboard.press('Enter');
  await card
    .getByText('복사하지 못했습니다. 텍스트를 선택해 복사하세요.')
    .waitFor();
  await page.reload();
  await page.getByText('기존 답변입니다.', { exact: true }).waitFor();
  templates.push({
    ...templates[0],
    id: 'other-template',
    name: '두 번째 템플릿',
    description: '템플릿 개요를 두 줄로 표시합니다. '.repeat(40),
  });
  let releasePreview;
  previewGate = new Promise((resolve) => {
    releasePreview = resolve;
  });
  const beforePreview = previewCalls;
  const composerBeforeTemplate = await page.locator('.composer').boundingBox();
  await page.getByRole('button', { name: '템플릿', exact: true }).click();
  const templatePanel = page.getByRole('region', {
    name: '템플릿 선택',
    exact: true,
  });
  await templatePanel.locator('.template-options button').first().waitFor();
  assert.equal((await templatePanel.boundingBox()).width, 400);
  assert(await templatePanel.locator('.template-inline-preview').isHidden());
  assert.deepEqual(
    await page.locator('.composer').boundingBox(),
    composerBeforeTemplate,
  );
  const checkTemplateSize = async (phase) => {
    for (const theme of ['light', 'dark']) {
      await page.evaluate((value) => {
        document.documentElement.dataset.theme = value;
      }, theme);
      for (const width of [320, 390, 424, 767, 768, 1024, 1440]) {
        await page.setViewportSize({
          width,
          height: width === 320 ? 420 : 1000,
        });
        await page.evaluate(
          () =>
            new Promise((done) =>
              requestAnimationFrame(() => requestAnimationFrame(done)),
            ),
        );
        await checkCommonWidth(templatePanel);
        assert(
          await templatePanel.evaluate((el) => {
            const r = el.getBoundingClientRect();
            return (
              r.width <= 400 &&
              r.left >= 11 &&
              r.top >= 11 &&
              r.right <= innerWidth - 11 &&
              r.bottom <= innerHeight - 11 &&
              el.scrollWidth <= el.clientWidth
            );
          }),
        );
        const templateLayout = await templatePanel.evaluate((el) => {
          const panel = el.getBoundingClientRect();
          const composer = document
            .querySelector('.composer')
            .getBoundingClientRect();
          const search = el
            .querySelector('.template-inline-list > input')
            .getBoundingClientRect();
          const refresh = el
            .querySelector('.template-refresh')
            .getBoundingClientRect();
          return {
            aligned: Math.abs(panel.right - composer.right) <= 1,
            refreshAbove: refresh.bottom <= search.top,
            refreshRight: Math.abs(refresh.right - search.right) <= 1,
          };
        });
        assert.deepEqual(templateLayout, {
          aligned: true,
          refreshAbove: true,
          refreshRight: true,
        });
        if (phase === 'long-expanded') {
          const beforeScroll = await templatePanel
            .locator('.template-dialog-actions')
            .boundingBox();
          assert(
            await templatePanel
              .locator('.template-picker-body')
              .evaluate((el) => {
                el.scrollTop = el.scrollHeight;
                return el.scrollTop > 0;
              }),
          );
          assert.deepEqual(
            await templatePanel
              .locator('.template-dialog-actions')
              .boundingBox(),
            beforeScroll,
          );
        }
        assert(
          await templatePanel
            .locator('.template-dialog-actions')
            .evaluate((el) => {
              const r = el.getBoundingClientRect();
              const hit = document.elementFromPoint(
                r.right - 16,
                r.bottom - 16,
              );
              return (
                r.top >= 12 && r.bottom <= innerHeight - 12 && el.contains(hit)
              );
            }),
        );
        if ([320, 1440].includes(width))
          await page.screenshot({
            path: resolve(
              output,
              `template-compact-${phase}-${theme}-${width}.png`,
            ),
            fullPage: true,
          });
        await templatePanel.locator('.template-picker-body').evaluate((el) => {
          el.scrollTop = 0;
        });
      }
    }
    await page.evaluate(() => {
      document.documentElement.dataset.theme = 'light';
    });
  };
  await checkTemplateSize('list');
  await page
    .locator('.template-inline-list button')
    .filter({ hasText: '권한 예외 템플릿' })
    .click();
  await page.getByText(/지정 모델을 사용할 수 없습니다/).waitFor();
  await page.waitForFunction(() =>
    document
      .querySelector('.composer-tool-panel')
      ?.textContent.includes('적용 내용을 확인하는 중'),
  );
  while (previewCalls === beforePreview)
    await new Promise((resolve) => setTimeout(resolve, 10));
  await page
    .locator('.template-inline-list button')
    .filter({ hasText: '두 번째 템플릿' })
    .click();
  await page
    .locator('.template-preview')
    .getByText(longTemplatePrompt, { exact: true })
    .waitFor({ state: 'attached' });
  releasePreview();
  const previewDetails = templatePanel.locator('.template-preview-details');
  const previewSummary = previewDetails.locator('summary');
  assert.equal(await previewDetails.getAttribute('open'), null);
  assert(await templatePanel.locator('.template-preview pre').isHidden());
  assert(
    await templatePanel
      .locator('.template-overview')
      .evaluate(
        (el) =>
          el.getBoundingClientRect().height <=
          parseFloat(getComputedStyle(el).lineHeight) * 2 + 1,
      ),
  );
  await checkTemplateSize('long-collapsed');
  await previewSummary.focus();
  await previewSummary.press('Enter');
  await templatePanel.locator('.template-preview pre').waitFor();
  assert.equal(
    await templatePanel.locator('.template-preview pre').textContent(),
    longTemplatePrompt,
  );
  await templatePanel.getByRole('combobox', { name: /적용할 모델/ }).waitFor();
  await checkTemplateSize('long-expanded');
  assert.equal(
    await page
      .locator('.template-inline-list button[aria-pressed="true"]')
      .innerText()
      .then((t) => t.includes('두 번째 템플릿')),
    true,
  );
  await page.getByLabel('템플릿 검색').fill('unmatched');
  await page.getByText('검색 조건에 맞는 템플릿이 없습니다.').waitFor();
  await page.getByLabel('템플릿 검색').fill('');
  await page
    .locator('.template-inline-list button')
    .filter({ hasText: '권한 예외 템플릿' })
    .click();
  await page
    .locator('.template-preview')
    .getByText('템플릿 프롬프트', { exact: true })
    .waitFor({ state: 'attached' });
  assert.equal(await previewDetails.getAttribute('open'), null);
  assert(await templatePanel.locator('.template-preview pre').isHidden());
  templates = templates.filter((t) => t.id !== 'other-template');
  await checkTemplateSize('preview');
  await previewSummary.click();
  await templatePanel.locator('.template-preview dl').waitFor();
  await previewSummary.click();

  await page.screenshot({
    path: resolve(output, 'template-chooser.png'),
    fullPage: true,
  });
  await page.locator('.template-preview').waitFor({ state: 'attached' });
  assert.equal(applyCalls, 0);
  assert.equal(
    await page.getByRole('dialog', { name: '템플릿 선택' }).count(),
    0,
  );
  assert(
    await page.getByRole('button', { name: '적용', exact: true }).isDisabled(),
  );
  const previewCount = previewCalls;
  await page.getByRole('button', { name: '템플릿 선택 접기' }).click();
  await page
    .getByRole('button', { name: '템플릿 · 미적용', exact: true })
    .click();
  await page.locator('.template-preview').waitFor({ state: 'attached' });
  assert.equal(previewCalls, previewCount);
  await page.getByRole('checkbox').check();
  const footerButtons = await page
    .locator('.template-dialog-actions button')
    .evaluateAll((nodes) =>
      nodes.map((n) => ({
        text: n.getAttribute('aria-label') || n.textContent.trim(),
        top: n.getBoundingClientRect().top,
        left: n.getBoundingClientRect().left,
      })),
    );
  assert.deepEqual(
    footerButtons.map((b) => b.text),
    ['취소', '적용'],
  );
  assert(Math.abs(footerButtons[0].top - footerButtons[1].top) < 1);
  assert(footerButtons[1].left > footerButtons[0].left);
  templateConflict = true;
  await page.getByRole('button', { name: '적용', exact: true }).click();
  await page
    .getByRole('region', { name: '템플릿 선택' })
    .getByRole('alert')
    .waitFor();
  assert.equal(applyCalls, 0);
  await page
    .getByRole('button', { name: '목록·미리보기 새로고침', exact: true })
    .click();
  await page
    .getByRole('button', { name: '최신 설정 확인', exact: true })
    .click();
  await page.locator('.template-preview').waitFor({ state: 'attached' });
  await page.locator('.template-exclusions input').check();
  failAppliedRead = true;
  await page.getByRole('button', { name: '적용', exact: true }).click();
  await page
    .getByText('템플릿은 적용됐지만 최신 설정을 불러오지 못했습니다.', {
      exact: false,
    })
    .waitFor();
  assert.equal(applyCalls, 1);
  await page
    .getByRole('button', { name: '대화 설정 다시 불러오기', exact: true })
    .click();
  await page
    .getByRole('region', { name: '템플릿 선택' })
    .waitFor({ state: 'detached' });
  assert.equal(applyCalls, 1);
  assert.equal(conv.generationParameters.maxOutputTokens, 16384);
  await page.getByRole('button', { name: '설정', exact: true }).click();
  const settings = page.getByRole('dialog', { name: '대화 설정' });
  const reasoning = settings.locator('.parameter-item').filter({
    has: page.getByText('Reasoning effort', { exact: true }),
  });
  const imageBudget = settings.locator('input[name=imageTokenEstimate]');
  assert.equal(await imageBudget.inputValue(), '4096');
  await imageBudget.fill('8192');
  assert.equal(await reasoning.locator('select').isDisabled(), true);
  assert.equal(await reasoning.locator('select').isVisible(), false);
  const outputTokenItem = settings.locator('.parameter-item').filter({
    has: page.getByText('최대 출력 토큰', { exact: true }),
  });
  assert.equal(
    await outputTokenItem.locator('input[type=number]').inputValue(),
    '16384',
  );
  const outputTokenHelp = outputTokenItem.locator('.parameter-help');
  assert.equal(await outputTokenHelp.getAttribute('open'), null);
  const summaryBox = await outputTokenHelp.locator('summary').boundingBox();
  const toggleBox = await outputTokenItem
    .locator('.parameter-toggle')
    .boundingBox();
  assert.equal(summaryBox.y, toggleBox.y);
  assert(summaryBox.x + summaryBox.width <= toggleBox.x);
  assert.equal(
    await outputTokenItem
      .getByRole('spinbutton', { name: '최대 출력 토큰', exact: true })
      .inputValue(),
    '16384',
  );
  await outputTokenHelp.locator('summary').click();
  await outputTokenHelp.locator('summary').click();
  assert.equal(
    await outputTokenItem.locator('input[type=number]').inputValue(),
    '16384',
  );
  await reasoning.getByRole('checkbox', { name: '직접 설정' }).check();
  await reasoning.getByRole('combobox').selectOption('none');
  const outputTransport = settings
    .locator('.parameter-item')
    .filter({ has: page.getByText('출력 한도 전송 방식', { exact: true }) });
  await outputTransport.getByRole('checkbox', { name: '직접 설정' }).check();
  await outputTransport
    .getByRole('combobox')
    .selectOption('max_completion_tokens');
  await settings
    .getByRole('button', { name: '설정 저장', exact: true })
    .click();
  await settings.waitFor({ state: 'detached' });
  assert.equal(conv.generationParameters.reasoningEffort, 'none');
  assert.equal(conv.imageTokenEstimate, 8192);
  await page.reload();
  await page.getByRole('button', { name: '설정', exact: true }).click();
  assert.equal(await reasoning.getByRole('combobox').inputValue(), 'none');
  assert.equal(await imageBudget.inputValue(), '8192');
  assert.equal(
    await outputTransport.getByRole('combobox').inputValue(),
    'max_completion_tokens',
  );
  await outputTransport.scrollIntoViewIfNeeded();
  await page.screenshot({
    path: resolve(output, 'output-token-settings.png'),
    fullPage: true,
  });
  for (const theme of ['light', 'dark']) {
    await page.evaluate((value) => {
      document.documentElement.dataset.theme = value;
    }, theme);
    for (const width of [390, 1440]) {
      await page.setViewportSize({ width, height: 1000 });
      await imageBudget.scrollIntoViewIfNeeded();
      assert(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
      await page.screenshot({
        path: resolve(output, `image-settings-${theme}-${width}.png`),
        fullPage: true,
      });
    }
  }
  assert.equal(await reasoning.getByRole('checkbox').isChecked(), true);
  await reasoning.getByRole('combobox').selectOption('high');
  await settings
    .getByRole('button', { name: '설정 저장', exact: true })
    .click();
  await settings.waitFor({ state: 'detached' });
  assert.equal(conv.generationParameters.reasoningEffort, 'high');
  await trigger.click();
  await reasoningDialog
    .getByRole('radio', { name: '커스텀', exact: true })
    .check();
  await gauge.focus();
  await gauge.press('Home');
  await reasoningDialog.getByText('고급 설정', { exact: true }).click();
  await directEffort.fill('min');
  await reasoningDialog
    .getByRole('button', { name: '적용', exact: true })
    .click();
  await reasoningDialog.waitFor({ state: 'detached' });
  await page.getByRole('button', { name: '답변 재생성', exact: true }).click();
  const regenerationConfirm = page.getByRole('dialog', {
    name: '재생성 확인',
    exact: true,
  });
  assert.deepEqual(
    await regenerationConfirm
      .locator('.dialog-actions button')
      .allTextContents(),
    ['취소', '재생성'],
  );
  assert(
    await regenerationConfirm.locator('.dialog-actions').evaluate((el) => {
      const last = el.lastElementChild.getBoundingClientRect();
      return Math.abs(last.right - el.getBoundingClientRect().right) <= 1;
    }),
  );
  await page.screenshot({
    path: resolve(output, 'regeneration-confirm-alignment.png'),
  });
  await page
    .getByRole('dialog', { name: '재생성 확인', exact: true })
    .getByRole('button', { name: '재생성', exact: true })
    .click();
  await page.getByRole('button', { name: '답변 중지' }).waitFor();
  assert.deepEqual(
    requests.findLast((r) => r.path.endsWith('/regeneration-jobs')).body
      .reasoning,
    { mode: 'openai-effort', value: 'none', effortOverride: 'min' },
  );
  assert.equal(
    requests.findLast((r) => r.path.endsWith('/regeneration-jobs')).body
      .parameters.outputTokenParameter,
    'max_completion_tokens',
  );
  assert.equal(conv.generationParameters.reasoningEffort, 'high');
  assert.equal(await trigger.isDisabled(), true);

  await page.getByText('생각하는 중…', { exact: true }).waitFor();
  assert.equal(
    await page
      .getByRole('button', { name: '메시지 수정', exact: true })
      .isDisabled(),
    true,
  );
  assert.equal(
    await page
      .getByRole('button', { name: '메시지 삭제', exact: true })
      .isDisabled(),
    true,
  );
  assert.equal(await card.count(), 1);
  assert.equal(
    await page.getByText('기존 답변입니다.', { exact: true }).count(),
    0,
  );
  await page.reload();
  await page.getByText('생각하는 중…', { exact: true }).waitFor();
  assert.equal(await card.count(), 1);
  job.citations = {
    sources: [
      { url: 'https://example.test/new', title: '새 출처', provider: 'gemini' },
    ],
    truncated: false,
  };
  job.revision = String(Number(job.revision) + 1);
  for (const res of listeners)
    res.write(
      `id: ${job.revision}\nevent: state\ndata: ${JSON.stringify({ revision: job.revision, status: 'streaming', citations: job.citations })}\n\n`,
    );
  await page.getByRole('link', { name: '새 출처', exact: false }).waitFor();
  await page.reload();
  await page.getByRole('link', { name: '새 출처', exact: false }).waitFor();
  terminal('completed');
  await page.getByText('새로운 답변입니다.', { exact: true }).waitFor();
  await page
    .getByRole('button', { name: '답변 재생성', exact: true })
    .waitFor();
  assert.equal(await card.count(), 1);
  await page.getByRole('button', { name: '이전 답변', exact: true }).click();
  await page.getByText('기존 답변입니다.', { exact: true }).waitFor();
  assert.equal(await card.count(), 1);
  await page.getByRole('button', { name: '답변 재생성', exact: true }).click();
  await page
    .getByRole('dialog', { name: '재생성 확인', exact: true })
    .getByRole('button', { name: '재생성', exact: true })
    .click();
  await page.getByRole('button', { name: '답변 중지' }).waitFor();
  await page.getByRole('button', { name: '답변 중지' }).click();
  await page.getByText('부분 답변', { exact: true }).waitFor();
  assert.equal(await card.count(), 1);
  await page.reload();
  await page.getByText('부분 답변', { exact: true }).waitFor();
  assert.equal(await card.count(), 1);
  for (const theme of ['light', 'dark']) {
    await page.evaluate((value) => {
      document.documentElement.dataset.theme = value;
    }, theme);
    for (const width of [360, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 1000 });
      await page.screenshot({
        path: resolve(
          output,
          `chat-${width}${theme === 'dark' ? '-dark' : ''}.png`,
        ),
        fullPage: true,
      });
      const rects = await page.locator('.chat-message').evaluateAll((nodes) =>
        nodes.map((n) => {
          const r = n.getBoundingClientRect();
          return {
            role: n.classList.contains('user') ? 'user' : 'assistant',
            left: r.left,
            right: r.right,
          };
        }),
      );
      assert(Math.abs(rects[0].right - rects[1].right) <= 1);
      assert(
        await card.evaluate((node) => {
          const parent = node.parentElement;
          const style = getComputedStyle(node);
          const container = getComputedStyle(parent);
          const available =
            parent.clientWidth -
            parseFloat(container.paddingLeft) -
            parseFloat(container.paddingRight);
          return (
            Math.abs(node.getBoundingClientRect().width - available) <= 1 &&
            style.borderTopWidth === '0px' &&
            style.backgroundColor === 'rgba(0, 0, 0, 0)'
          );
        }),
      );
      assert(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= window.innerWidth,
        ),
      );
    }
  }
  for (const theme of ['light', 'dark']) {
    await page.evaluate((t) => {
      localStorage.setItem('modelnaru-theme', t);
      document.documentElement.dataset.theme = t;
    }, theme);
    for (const width of [390, 1440]) {
      await page.setViewportSize({ width, height: 960 });
      if (
        (await page
          .locator('.chat-toolbar .workspace-menu')
          .getAttribute('open')) === null
      ) {
        await page.getByLabel('대화 더보기', { exact: true }).click();
      }
      await page.getByRole('button', { name: '내보내기', exact: true }).click();
      const exportDialog = page.getByRole('dialog', { name: '대화 내보내기' });
      assert.equal(await exportDialog.getByRole('checkbox').isChecked(), false);
      await page.screenshot({
        path: resolve(output, `export-${theme}-${width}.png`),
        fullPage: true,
      });
      assert(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= window.innerWidth,
        ),
      );
      await exportDialog
        .getByRole('button', { name: '취소', exact: true })
        .click();
    }
  }
  if (
    (await page
      .locator('.chat-toolbar .workspace-menu')
      .getAttribute('open')) === null
  ) {
    await page.getByLabel('대화 더보기', { exact: true }).click();
  }
  await page.getByRole('button', { name: '내보내기', exact: true }).click();
  let exportDialog = page.getByRole('dialog', { name: '대화 내보내기' });
  await exportDialog.getByRole('combobox').selectOption('json');
  exportFail = true;
  await exportDialog.getByRole('button', { name: '파일 내려받기' }).click();
  await exportDialog.getByRole('alert').waitFor();
  assert.equal(
    await exportDialog.evaluate((node) => node.closest('details').open),
    true,
    'A disabled download button must not close the menu and hide its dialog',
  );
  exportFail = false;
  let downloading = page.waitForEvent('download');
  await exportDialog.getByRole('button', { name: '파일 내려받기' }).click();
  let downloaded = await downloading;
  assert.equal(downloaded.suggestedFilename(), 'modelnaru-한글.json');
  await downloaded.saveAs(resolve(output, 'export.json'));
  const exportedDoc = JSON.parse(
    await readFile(resolve(output, 'export.json'), 'utf8'),
  );
  assert.equal(exportedDoc.messages.length, 120);
  assert.deepEqual(exportedDoc.messages[0].citations, fixtureCitations);
  assert.equal(exportedDoc.conversation.systemPrompt, undefined);
  if (
    (await page
      .locator('.chat-toolbar .workspace-menu')
      .getAttribute('open')) === null
  ) {
    await page.getByLabel('대화 더보기', { exact: true }).click();
  }
  await page.getByRole('button', { name: '내보내기', exact: true }).click();
  exportDialog = page.getByRole('dialog', { name: '대화 내보내기' });
  await exportDialog.getByRole('checkbox').check();
  downloading = page.waitForEvent('download');
  await exportDialog.getByRole('button', { name: '파일 내려받기' }).click();
  downloaded = await downloading;
  await downloaded.saveAs(resolve(output, 'export.md'));
  assert(
    (await readFile(resolve(output, 'export.md'), 'utf8')).includes(
      'private fixture prompt',
    ),
  );
  assert.equal(
    await page.getByText('출처 정보 없음', { exact: true }).count(),
    0,
  );
  await page
    .locator('.message-feedback-error')
    .getByText('중지됨', { exact: true })
    .waitFor();
  await page.getByRole('button', { name: '이전 답변', exact: true }).click();
  await page.getByRole('link', { name: '새 출처', exact: false }).waitFor();
  await page.getByRole('button', { name: '이전 답변', exact: true }).click();
  for (const theme of ['light', 'dark']) {
    await page.evaluate((t) => {
      document.documentElement.dataset.theme = t;
    }, theme);
    for (const width of [390, 1440]) {
      await page.setViewportSize({ width, height: 960 });
      const source = page.getByRole('link', {
        name: '한글 출처',
        exact: false,
      });
      await source.waitFor();
      assert.equal(
        await source.getAttribute('href'),
        'https://example.test/source',
      );
      assert.equal(await source.getAttribute('rel'), 'noopener noreferrer');
      assert.equal(await source.getAttribute('referrerpolicy'), 'no-referrer');
      assert.equal(
        await page
          .locator('.chat-citations script, .chat-citations img')
          .count(),
        0,
      );
      assert(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= window.innerWidth,
        ),
      );
      await page.screenshot({
        path: resolve(output, `citations-${theme}-${width}.png`),
        fullPage: true,
      });
    }
  }
  const savedOriginal = structuredClone(original);
  const startsBeforeFeedback = starts;
  for (const state of [
    {
      name: 'failed-empty',
      status: 'failed',
      content: '',
      citations: undefined,
    },
    {
      name: 'failed-partial',
      status: 'failed',
      content: '보존할 부분 답변',
      citations: fixtureCitations,
    },
    {
      name: 'cancelled-partial',
      status: 'cancelled',
      content: '사용자가 중지한 부분 답변',
      citations: undefined,
    },
  ]) {
    Object.assign(original, {
      status: state.status,
      content: state.content,
      citations: state.citations,
      errorCode:
        state.status === 'failed'
          ? 'CHAT_PROVIDER_UPSTREAM_ERROR'
          : 'CHAT_CANCELLED',
    });
    await page.reload();
    const feedback = page.locator(
      '.chat-message.assistant .message-feedback-error',
    );
    await feedback.waitFor();
    assert.equal(await page.locator('.citation-empty').count(), 0);
    if (state.content)
      await page.getByText(state.content, { exact: true }).waitFor();
    if (state.citations)
      await page
        .getByRole('link', { name: '한글 출처', exact: false })
        .waitFor();
    assert.equal(await feedback.locator('.response-navigation').count(), 1);
    for (const theme of ['light', 'dark']) {
      await page.evaluate((t) => {
        document.documentElement.dataset.theme = t;
      }, theme);
      for (const width of [320, 1440]) {
        await page.setViewportSize({
          width,
          height: width === 320 ? 420 : 900,
        });
        await feedback.scrollIntoViewIfNeeded();
        assert(
          await feedback.evaluate((el) => {
            const r = el.getBoundingClientRect();
            return (
              r.left >= 11 &&
              r.right <= innerWidth - 11 &&
              [...el.children].every((child) => {
                const c = child.getBoundingClientRect();
                return c.left >= r.left - 1 && c.right <= r.right + 1;
              })
            );
          }),
        );
        await page.screenshot({
          path: resolve(output, `${state.name}-${theme}-${width}.png`),
          fullPage: true,
        });
      }
    }
    await feedback
      .getByRole('button', { name: '답변 재생성', exact: true })
      .click();
    const retryConfirmation = page.getByRole('dialog', { name: '재생성 확인' });
    assert.match(await retryConfirmation.innerText(), /사용량/);
    await retryConfirmation
      .getByRole('button', { name: '취소', exact: true })
      .click();
  }
  assert.equal(starts, startsBeforeFeedback);
  Object.assign(original, savedOriginal);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.reload();
  await page.getByText('기존 답변입니다.', { exact: true }).waitFor();
  const questionCard = page.locator('.chat-message.user');
  await questionCard
    .getByRole('button', { name: '메시지 수정', exact: true })
    .click();
  const editor = questionCard.getByRole('textbox', {
    name: '사용자 메시지 수정 내용',
  });
  assert.equal(await editor.inputValue(), '안녕');
  await editor.fill('취소할 수정');
  await questionCard.getByRole('button', { name: '취소', exact: true }).click();
  assert.equal(conv.messages[0].content, '안녕');
  await questionCard
    .getByRole('button', { name: '메시지 수정', exact: true })
    .focus();
  await page.keyboard.press('Enter');
  await editor.fill('수정한 사용자 질문입니다.');
  for (const theme of ['light', 'dark']) {
    await page.evaluate((value) => {
      document.documentElement.dataset.theme = value;
    }, theme);
    for (const width of [360, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 1000 });
      await editor.scrollIntoViewIfNeeded();
      assert(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
      await page.screenshot({
        path: resolve(output, `message-edit-${theme}-${width}.png`),
        fullPage: true,
      });
    }
  }
  editFail = true;
  await questionCard
    .getByRole('button', { name: '수정하여 전송', exact: true })
    .click();
  await page
    .getByRole('alert')
    .filter({ hasText: '현재 경로의 질문만 수정할 수 있습니다.' })
    .waitFor();
  assert.equal(await editor.inputValue(), '수정한 사용자 질문입니다.');
  editFail = false;
  await questionCard
    .getByRole('button', { name: '수정하여 전송', exact: true })
    .click();
  await page.getByText('수정된 질문의 답변', { exact: true }).waitFor();
  await page.reload();
  await page.getByText('수정한 사용자 질문입니다.', { exact: true }).waitFor();
  const deletesBefore = requests.filter(
    (r) => r.method === 'DELETE' && r.path.includes('/messages/'),
  ).length;
  await questionCard
    .getByRole('button', { name: '메시지 삭제', exact: true })
    .click();
  await page
    .getByRole('dialog', { name: '삭제 확인', exact: true })
    .getByRole('button', { name: '취소', exact: true })
    .click();
  assert.equal(
    requests.filter(
      (r) => r.method === 'DELETE' && r.path.includes('/messages/'),
    ).length,
    deletesBefore,
  );
  deleteFail = true;
  await questionCard
    .getByRole('button', { name: '메시지 삭제', exact: true })
    .click();
  await page
    .getByRole('dialog', { name: '삭제 확인', exact: true })
    .getByRole('button', { name: '삭제', exact: true })
    .click();
  await page
    .getByRole('alert')
    .filter({ hasText: '이 대화에서 생성 중입니다.' })
    .waitFor();
  assert.equal(await questionCard.count(), 1);
  deleteFail = false;
  await questionCard
    .getByRole('button', { name: '메시지 삭제', exact: true })
    .click();
  await page
    .getByRole('dialog', { name: '삭제 확인', exact: true })
    .getByRole('button', { name: '삭제', exact: true })
    .click();
  await page
    .getByText('첫 메시지를 입력해 대화를 시작하세요.', { exact: true })
    .waitFor();
  await page.reload();
  assert.equal(await page.locator('.chat-message').count(), 0);
  await page
    .getByText('첫 메시지를 입력해 대화를 시작하세요.', { exact: true })
    .waitFor();
  const listToggle = page.getByRole('button', {
    name: '대화 목록',
    exact: true,
  });
  if ((await listToggle.getAttribute('aria-expanded')) === 'false')
    await listToggle.click();
  await page.getByRole('button', { name: '본문 검색', exact: true }).click();
  const searchDialog = page.getByRole('dialog', { name: '대화 본문 검색' }),
    searchQuery = searchDialog.getByRole('textbox', { name: '본문 검색어' });
  await searchQuery.fill('없음');
  await searchDialog.getByRole('button', { name: '검색', exact: true }).click();
  await searchDialog
    .getByText('검색 결과가 없습니다.', { exact: true })
    .waitFor();
  await searchQuery.fill('오류');
  await searchDialog.getByRole('button', { name: '검색', exact: true }).click();
  await searchDialog
    .getByRole('alert')
    .filter({ hasText: '검색 시간이 초과됐습니다.' })
    .waitFor();
  await searchQuery.fill('한국어 %_');
  await searchDialog.getByRole('button', { name: '검색', exact: true }).click();
  await searchDialog
    .getByText('한국어 %_ 검색 결과 <script>plain</script>', { exact: true })
    .waitFor();
  await searchDialog
    .getByRole('button', { name: '검색 결과 더 보기', exact: true })
    .click();
  await searchDialog
    .getByText('이전 페이지 검색 결과', { exact: true })
    .waitFor();
  assert.equal(await searchDialog.locator('.chat-search-result').count(), 2);
  const branchBeforeSearch = conv.activeBranchId;
  for (const theme of ['light', 'dark']) {
    await page.evaluate((value) => {
      document.documentElement.dataset.theme = value;
    }, theme);
    for (const width of [390, 1440]) {
      await page.setViewportSize({ width, height: 1000 });
      assert(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
      await page.screenshot({
        path: resolve(output, `body-search-${theme}-${width}.png`),
        fullPage: true,
      });
    }
  }
  await searchDialog.locator('.chat-search-result').first().click();
  await searchDialog.getByRole('article', { name: '검색된 메시지' }).waitFor();
  assert.equal(
    await searchDialog
      .getByRole('article', { name: '검색된 메시지' })
      .evaluate((el) => el === document.activeElement),
    true,
  );
  await searchDialog
    .getByText('50개 이전 페이지의 원문입니다. 한국어 %_ 검색 결과', {
      exact: true,
    })
    .waitFor();
  assert.equal(conv.activeBranchId, branchBeforeSearch);
  assert.equal(
    await searchDialog
      .getByRole('button', { name: '메시지 수정', exact: true })
      .count(),
    0,
  );
  await searchDialog
    .getByRole('button', { name: '현재 대화 열기', exact: true })
    .click();
  await searchDialog.waitFor({ state: 'detached' });
  role = 'guest';
  previewExcluded = [];
  await page.reload();
  await page.getByRole('button', { name: '템플릿', exact: true }).click();
  await page
    .locator('.template-inline-list button')
    .filter({ hasText: '권한 예외 템플릿' })
    .click();
  await page.locator('.template-preview').waitFor({ state: 'attached' });
  await page.getByRole('button', { name: '적용', exact: true }).click();
  await page
    .getByRole('region', { name: '템플릿 선택' })
    .waitFor({ state: 'detached' });
  assert.equal(applyCalls, 2);
  role = 'admin';
  await page.reload();
  await page.getByRole('button', { name: '템플릿', exact: true }).click();
  await page.getByRole('heading', { name: '시스템 프롬프트 템플릿' }).waitFor();
  assert.equal(
    await page
      .locator('.template-manager .section-heading')
      .getByRole('button', { name: '새로고침', exact: true })
      .count(),
    1,
  );
  assert.equal(
    await page
      .locator('.template-manager .section-heading')
      .getByRole('button', { name: '새 템플릿', exact: true })
      .count(),
    1,
  );
  const outputField = page.locator('.parameter-item').filter({
    has: page.locator('.parameter-title', { hasText: '최대 출력 토큰' }),
  });
  await outputField.getByText('기존 값 유지', { exact: true }).waitFor();
  await page.getByText('기본값으로 되돌릴 항목', { exact: true }).click();
  const resetOutput = page.locator(
    'input[name="resetParameter"][value="maxOutputTokens"]',
  );
  await resetOutput.check();
  await outputField.getByText('기본값으로 복원', { exact: true }).waitFor();
  await outputField.getByRole('checkbox', { name: '직접 설정' }).check();
  assert.equal(await resetOutput.isChecked(), false);
  assert.equal(await resetOutput.isDisabled(), true);
  await outputField.getByRole('checkbox', { name: '직접 설정' }).uncheck();
  await resetOutput.check();
  await page.getByLabel('이름', { exact: true }).fill('새 템플릿');
  await page
    .getByLabel('시스템 프롬프트', { exact: true })
    .fill('관리자 프롬프트');
  await page.getByRole('button', { name: '템플릿 저장' }).click();
  await page
    .getByText('템플릿을 저장했습니다. 기존 대화의 적용값은 유지됩니다.')
    .waitFor();
  assert(templates.some((t) => t.name === '새 템플릿'));
  assert.deepEqual(
    templates.find((t) => t.name === '새 템플릿').settings.resetParameters,
    ['maxOutputTokens'],
  );
  const savedTemplate = structuredClone(
    templates.find((t) => t.name === '새 템플릿'),
  );
  const templateRow = page.locator('.template-list .user-row').filter({
    has: page.getByRole('heading', { name: '새 템플릿', exact: true }),
  });
  await page.getByLabel('설명', { exact: true }).fill('저장 전 설명');
  await templateRow
    .getByRole('button', { name: '비활성화', exact: true })
    .click();
  await templateRow.getByText('비활성', { exact: true }).waitFor();
  assert.equal(
    await page.getByLabel('설명', { exact: true }).inputValue(),
    '저장 전 설명',
  );
  assert.equal(
    await page.getByRole('checkbox', { name: '사용자에게 공개' }).isChecked(),
    false,
  );
  assert.deepEqual(
    templates.find((t) => t.id === savedTemplate.id).settings,
    savedTemplate.settings,
  );
  await templateRow
    .getByRole('button', { name: '활성화', exact: true })
    .click();
  await templateRow.locator('.account-status.active').waitFor();
  assert.equal(
    await page.getByRole('checkbox', { name: '사용자에게 공개' }).isChecked(),
    true,
  );
  assert.equal(
    await templateRow.locator('.row-actions .danger-button').innerText(),
    '삭제',
  );
  const headingActions = await page
    .locator('.template-manager .section-heading .row-actions button')
    .allTextContents();
  assert.deepEqual(headingActions, ['새 템플릿', '새로고침']);
  await page.setViewportSize({ width: 360, height: 900 });
  const actionAlignment = await templateRow
    .locator('.row-actions')
    .evaluate((node) => {
      const style = getComputedStyle(node);
      const right =
        node.getBoundingClientRect().right -
        parseFloat(style.paddingRight) -
        parseFloat(style.borderRightWidth);
      const rows = new Map();
      for (const button of node.querySelectorAll('button')) {
        const box = button.getBoundingClientRect();
        rows.set(
          Math.round(box.top),
          Math.max(rows.get(Math.round(box.top)) ?? 0, box.right),
        );
      }
      return { right, rowEnds: [...rows.values()] };
    });
  assert(actionAlignment.rowEnds.length > 0);
  for (const right of actionAlignment.rowEnds)
    assert(
      Math.abs(right - actionAlignment.right) < 1,
      'Each button row must align right',
    );
  assert(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  );
  await page.screenshot({
    path: resolve(output, 'admin-mobile.png'),
    fullPage: true,
  });
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.screenshot({ path: resolve(output, 'admin.png'), fullPage: true });
  const defaultsBeforeDelete = structuredClone(conv.generationParameters);
  await templateRow.getByRole('button', { name: '삭제', exact: true }).click();
  const templateConfirm = page.getByRole('dialog', {
    name: '삭제 확인',
    exact: true,
  });
  await templateConfirm.waitFor();
  assert.equal(
    await templateConfirm
      .getByRole('button', { name: '취소', exact: true })
      .evaluate((el) => el === document.activeElement),
    true,
  );
  await templateConfirm.press('Escape');
  assert.equal(await templateRow.count(), 1);
  await templateRow.getByRole('button', { name: '삭제', exact: true }).click();
  await templateConfirm
    .getByRole('button', { name: '삭제', exact: true })
    .click();
  await templateRow.waitFor({ state: 'detached' });
  assert.deepEqual(conv.generationParameters, defaultsBeforeDelete);
  designAudit.finish();
  assert.deepEqual(errors, []);
  assert.deepEqual(external, []);
  await writeFile(
    resolve(output, 'result.json'),
    JSON.stringify(
      {
        apiMode: 'loopback-fixture',
        productionApiRequests: productionRequests.filter((r) =>
          r.path.startsWith('/api/'),
        ).length,
        webOrigin: deployedOrigin || origin,
        browserOrigin: origin,
        productionRequests,
        starts,
        previewCalls,
        applyCalls,
        errors,
        external,
        screenshots: JSON.parse(
          await readFile(resolve(output, 'design-audit.json'), 'utf8'),
        ).length,
        requests: requests.length,
      },
      null,
      2,
    ),
  );
  console.log('R3 browser acceptance passed');
} catch (e) {
  if (page)
    await page
      .screenshot({ path: resolve(output, 'failure.png'), fullPage: true })
      .catch(() => {});
  await writeFile(
    resolve(output, 'failure.json'),
    JSON.stringify(
      { message: e.message, errors, requests: requests.slice(-20) },
      null,
      2,
    ),
  );
  throw e;
} finally {
  await browser?.close();
  server.closeAllConnections();
  await new Promise((r) => server.close(r));
  next?.kill();
  await writeFile(resolve(output, 'next.log'), log);
}
