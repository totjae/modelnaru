import { installDesignAudit } from './design-system-audit.mjs';
// R4 comparison browser acceptance: built Web with loopback fixture only, no Provider calls.
import assert from 'node:assert/strict';
import { createServer, request as httpRequest } from 'node:http';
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
    deployedOrigin
      ? 'tmp/comparison-browser-deployed'
      : 'tmp/comparison-browser',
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
const question = msg('q', 'user', '사용자 질문입니다.'),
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
models.push({ ...models[0], id: 'model-b', modelId: 'fixture-b' });
models.push({ ...models[0], id: 'model-c', modelId: 'fixture-c' });
conv.title = '두 모델 비교 검증';
conv.messages = [];
conv.messageCount = 0;
conv.branches[0].messages = [];
let comparison = null,
  starts = 0,
  startFailure = false,
  unknown = false,
  choiceFailure = false;
const keys = [],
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
const active = () =>
  comparison?.legs.some((l) =>
    ['queued', 'pending', 'streaming'].includes(l.status),
  );
function sync() {
  conv.activeJob = active()
    ? {
        id: comparison.legs.find((l) =>
          ['streaming', 'pending', 'queued'].includes(l.status),
        ).jobId,
        comparisonId: comparison.id,
        status: 'streaming',
      }
    : null;
  conv.messages = [
    question,
    {
      ...original,
      id: comparison.legs[0].messageId,
      content: comparison.legs[0].content,
      status: comparison.legs[0].status,
      jobId: comparison.legs[0].jobId,
    },
  ];
}
function begin(body) {
  starts++;
  question.content = body.content;
  comparison = {
    id: `compare-${starts}`,
    conversationId: 'chat',
    userMessageId: 'q',
    chosenMessageId: null,
    cancelRequested: false,
    inputTokenLimit: 10000,
    settingsRevision: conv.settingsRevision,
    isLatestQuestion: true,
    legs: body.models.map((m, i) => ({
      messageId: `answer-${starts}-${i}`,
      branchId: i ? 'second' : 'root',
      jobId: `job-${starts}-${i}`,
      providerModelId: m.providerModelId,
      modelId: models.find((v) => v.id === m.providerModelId).modelId,
      status: i ? 'queued' : 'streaming',
      content: '',
      errorCode: null,
      parameters: m.parameters,
      durationMs: null,
      inputTokens: null,
      outputTokens: null,
      citations: { sources: [], truncated: false },
    })),
  };
  sync();
}
const server = createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (!url.pathname.startsWith('/api/')) {
    if (deployedOrigin) return json(res, {}, 404);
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
  if (url.pathname === '/api/auth/session')
    return json(res, {
      principal: {
        type: 'user',
        id: 'fixture',
        username: '검증 사용자',
        displayName: null,
      },
    });
  if (url.pathname === '/api/access/models') return json(res, { models });
  if (url.pathname === '/api/conversations')
    return json(res, { conversations: [conv], nextCursor: null });
  if (url.pathname === '/api/conversations/chat') return json(res, conv);
  if (url.pathname.includes('/files/')) return json(res, { attachments: [] });
  if (url.pathname === '/api/chat-templates')
    return json(res, { templates: [] });
  if (url.pathname.includes('/jobs/')) {
    const leg = comparison.legs.find(
      (l) => l.jobId === url.pathname.split('/').at(-1),
    );
    return json(res, {
      job: { ...leg, id: leg.jobId, comparisonId: comparison.id },
    });
  }
  if (url.pathname.endsWith('/comparisons/latest'))
    return json(res, { comparison });
  if (url.pathname.endsWith('/comparisons') && req.method === 'POST') {
    keys.push(req.headers['idempotency-key']);
    if (startFailure)
      return json(
        res,
        {
          error: {
            code: 'DAILY_LIMIT_EXCEEDED',
            message: '오늘 호출 한도를 초과했습니다.',
          },
        },
        429,
      );
    const reused = keys.slice(0, -1).includes(keys.at(-1));
    if (!reused) begin(body);
    if (unknown) {
      unknown = false;
      return json(res, { error: { code: 'FIXTURE_UNKNOWN' } }, 502);
    }
    return json(res, { comparison }, reused ? 200 : 202);
  }
  if (url.pathname.endsWith('/choose')) {
    if (choiceFailure)
      return json(res, { error: { code: 'CHAT_SETTINGS_CONFLICT' } }, 409);
    assert.equal(body.settingsRevision, conv.settingsRevision);
    comparison.chosenMessageId = body.messageId;
    const leg = comparison.legs.find((l) => l.messageId === body.messageId);
    conv.activeBranchId = leg.branchId;
    conv.settingsRevision = String(Number(conv.settingsRevision) + 1);
    comparison.settingsRevision = conv.settingsRevision;
    conv.messages = [
      question,
      {
        ...original,
        id: leg.messageId,
        branchId: leg.branchId,
        content: leg.content,
        status: leg.status,
        citations: leg.citations,
      },
    ];
    return json(res, { comparison });
  }
  if (url.pathname.endsWith('/cancel')) {
    comparison.cancelRequested = true;
    for (const leg of comparison.legs)
      if (['queued', 'pending', 'streaming'].includes(leg.status)) {
        leg.status = 'cancelled';
        leg.errorCode = 'CHAT_CANCELLED';
      }
    sync();
    res.writeHead(204);
    res.end();
    return;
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
  const origin = deployedOrigin || fixtureOrigin;
  browser = await chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
    serviceWorkers: 'block',
  });
  if (deployedOrigin) {
    await context.route('**/*', async (route) => {
      const request = route.request(),
        url = new URL(request.url());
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
  const draft = page.getByRole('textbox', { name: '메시지', exact: true });
  const open = page.getByRole('button', { name: '두 모델 비교', exact: true });
  await open.click();
  const dialog = page.getByRole('region', {
    name: '비교 작성 모드',
    exact: true,
  });
  await dialog.waitFor();
  assert.equal(await page.getByRole('dialog').count(), 0);
  assert(
    await page
      .getByRole('button', { name: '두 모델로 전송', exact: true })
      .isDisabled(),
  );
  assert(
    await page
      .getByLabel('비교 모델 B')
      .locator('option[value="model"]')
      .evaluate((el) => el.disabled),
  );
  await draft.fill('공통 질문 한글');
  for (const theme of ['light', 'dark']) {
    await page.evaluate((value) => {
      document.documentElement.dataset.theme = value;
    }, theme);
    for (const width of [360, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 1000 });
      assert(
        await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
      );
      await page.screenshot({
        path: resolve(output, `dialog-${theme}-${width}.png`),
        fullPage: true,
      });
    }
  }
  await page.setViewportSize({ width: 360, height: 600 });
  await page.waitForFunction(
    () =>
      parseFloat(
        document.documentElement.style.getPropertyValue('--chat-viewport'),
      ) === (window.visualViewport?.height ?? innerHeight),
  );
  await page.evaluate(
    () =>
      new Promise((done) =>
        requestAnimationFrame(() => requestAnimationFrame(done)),
      ),
  );
  const composerBeforeSettings = await page.locator('.composer').boundingBox();
  await dialog.locator('.reasoning-trigger').first().click();
  const shortPanel = page.getByRole('region', {
    name: '모델 A 설정',
    exact: true,
  });
  await shortPanel.waitFor();
  const shortBounds = await page.evaluate(() => ({
    panel: document
      .querySelector('#composer-comparison-settings')
      .getBoundingClientRect()
      .toJSON(),
    composer: document
      .querySelector('.composer')
      .getBoundingClientRect()
      .toJSON(),
    height: innerHeight,
  }));
  assert(
    shortBounds.panel.height >= 240 &&
      shortBounds.panel.width <= 480 &&
      shortBounds.panel.top >= 12 &&
      shortBounds.composer.bottom <= shortBounds.height + 1,
    JSON.stringify(shortBounds),
  );
  assert.deepEqual(
    await page.locator('.composer').boundingBox(),
    composerBeforeSettings,
  );
  await page.screenshot({
    path: resolve(output, 'compare-short-viewport.png'),
    fullPage: true,
  });
  await shortPanel.press('Escape');
  await page.setViewportSize({ width: 1440, height: 1000 });
  await dialog
    .getByRole('button', { name: '일반 작성으로', exact: true })
    .click();
  assert.equal(await draft.inputValue(), '공통 질문 한글');
  assert.equal(starts, 0);
  await open.click();
  for (const [i, key] of ['Home', 'End'].entries()) {
    await dialog.locator('.reasoning-trigger').nth(i).click();
    const reasoningDialog = page.getByRole('region', {
      name: `모델 ${i === 0 ? 'A' : 'B'} 설정`,
      exact: true,
    });
    if (i === 0) {
      for (const theme of ['light', 'dark']) {
        await page.evaluate((value) => {
          document.documentElement.dataset.theme = value;
        }, theme);
        assert((await reasoningDialog.boundingBox()).width <= 480);
        const settingsBox = await reasoningDialog.boundingBox();
        assert(
          settingsBox.y + settingsBox.height <=
            (await dialog.boundingBox()).y - 7,
        );
        await page.screenshot({
          path: resolve(output, `compare-settings-${theme}.png`),
          fullPage: true,
        });
      }
      await reasoningDialog
        .getByText('이번 답변 설정', { exact: true })
        .click();
      const parameter = reasoningDialog.locator('.parameter-item').first();
      await parameter.getByRole('checkbox').check();
      await parameter.getByRole('spinbutton').fill('2048');
      await reasoningDialog
        .getByRole('button', { name: '모델 A 설정 접기', exact: true })
        .click();
      await dialog.locator('.reasoning-trigger').nth(i).click();
      await reasoningDialog
        .getByText('이번 답변 설정', { exact: true })
        .click();
      assert.equal(
        await parameter.getByRole('spinbutton').inputValue(),
        '2048',
      );
      await parameter.getByRole('checkbox').uncheck();
    }
    await reasoningDialog
      .getByRole('radio', { name: '커스텀', exact: true })
      .check();
    const range = reasoningDialog.getByRole('slider', { name: '추론량' });
    await range.focus();
    await range.press(key);
    if (i === 0) {
      await reasoningDialog.getByText('고급 설정', { exact: true }).click();
      await reasoningDialog
        .getByLabel('직접 전송할 추론값', { exact: true })
        .fill('ultra');
      const transport = reasoningDialog.locator('.parameter-item').filter({
        has: page.getByText('출력 한도 전송 방식', { exact: true }),
      });
      await transport.getByRole('checkbox').check();
      await transport
        .getByRole('combobox')
        .selectOption('max_completion_tokens');
      await page.screenshot({
        path: resolve(output, 'compare-direct-effort.png'),
        fullPage: true,
      });
    }
    await reasoningDialog
      .getByRole('button', { name: '적용', exact: true })
      .click();
    await reasoningDialog.waitFor({ state: 'detached' });
    assert.equal(await dialog.isVisible(), true);
  }
  await page.getByLabel('비교 모델 B').selectOption('model-c');
  assert.match(
    await dialog
      .locator('.reasoning-trigger')
      .nth(0)
      .getAttribute('aria-label'),
    /ultra/,
  );
  assert.match(
    await dialog
      .locator('.reasoning-trigger')
      .nth(1)
      .getAttribute('aria-label'),
    /디폴트/,
  );
  await page.getByLabel('비교 모델 B').selectOption('model-b');
  await dialog.locator('.reasoning-trigger').nth(1).click();
  const slotSettings = page.getByRole('region', { name: '모델 B 설정' });
  await slotSettings
    .getByRole('radio', { name: '커스텀', exact: true })
    .check();
  await slotSettings.getByRole('slider', { name: '추론량' }).press('End');
  await slotSettings.press('Escape');
  assert(
    await page
      .getByRole('button', { name: '두 모델로 전송', exact: true })
      .isDisabled(),
  );
  await dialog.locator('.reasoning-trigger').nth(1).click();
  await slotSettings.getByRole('button', { name: '적용', exact: true }).click();
  startFailure = true;
  await page
    .getByRole('button', { name: '두 모델로 전송', exact: true })
    .click();
  await dialog.getByRole('alert').waitFor();
  assert.equal(await draft.inputValue(), '공통 질문 한글');
  assert.equal(starts, 0);
  startFailure = false;
  unknown = true;
  await draft.press('Enter');
  await page
    .getByRole('button', { name: '같은 요청 확인', exact: true })
    .click();
  const results = page.getByRole('region', { name: '두 모델 비교 결과' });
  await results.waitFor();
  assert.equal(starts, 1);
  assert.deepEqual(
    requests
      .findLast((r) => r.path.endsWith('/comparisons') && r.method === 'POST')
      .body.models.map((m) => m.reasoning),
    [
      { mode: 'openai-effort', value: 'none', effortOverride: 'ultra' },
      { mode: 'openai-effort', value: 'max' },
    ],
  );
  assert.deepEqual(conv.generationParameters, {});
  assert.deepEqual(
    requests
      .findLast((r) => r.path.endsWith('/comparisons') && r.method === 'POST')
      .body.models.map((m) => m.parameters.outputTokenParameter),
    ['max_completion_tokens', undefined],
  );

  assert.equal(keys.at(-1), keys.at(-2));
  await dialog.waitFor({ state: 'detached' });
  assert.equal(
    requests.filter((r) => r.path.endsWith('/jobs') && r.method === 'POST')
      .length,
    0,
  );
  await results.getByText('대기 중', { exact: true }).waitFor();
  assert.equal(await draft.inputValue(), '');
  await page.reload();
  await results.getByText('대기 중', { exact: true }).waitFor();
  assert.equal(starts, 1);
  comparison.legs[0].status = 'completed';
  comparison.legs[0].content = '첫 번째 **답변 A**';
  comparison.legs[0].citations = fixtureCitations;
  comparison.legs[1].status = 'streaming';
  sync();
  await results.getByText('완료', { exact: true }).waitFor();
  comparison.legs[1].status = 'completed';
  comparison.legs[1].content =
    '두 번째 답변 B\n\n```js\nconst safe = true;\n```';
  for (const leg of comparison.legs) {
    leg.inputTokens = 50;
    leg.outputTokens = 20;
  }
  sync();
  await results
    .getByText('계속 대화할 답변을 선택하세요.', { exact: false })
    .waitFor();
  await draft.fill('선택 후 다음 질문');
  assert(
    await page
      .getByRole('button', { name: '보내기', exact: true })
      .isDisabled(),
  );
  for (const theme of ['light', 'dark']) {
    await page.evaluate((value) => {
      document.documentElement.dataset.theme = value;
    }, theme);
    for (const width of [360, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 1000 });
      assert(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
      const actionTops = await page
        .locator('.composer-actions > button')
        .evaluateAll((buttons) =>
          buttons.map((button) =>
            Math.round(button.getBoundingClientRect().top),
          ),
        );
      assert.equal(
        new Set(actionTops).size,
        1,
        'Composer buttons must stay in one row',
      );
      const panels = results.getByRole('tabpanel');
      await panels.first().waitFor();
      if (width < 768) {
        assert.equal(await panels.count(), 1);
        const tabs = results.getByRole('tab');
        await tabs.first().click();
        await tabs.first().press('ArrowRight');
        assert.equal(await tabs.nth(1).getAttribute('aria-selected'), 'true');
        await tabs.nth(1).press('ArrowLeft');
      } else {
        assert.equal(await panels.count(), 2);
      }
      const source = results.getByRole('link', {
        name: '한글 출처 <script>literal</script>',
      });
      assert.equal(
        await source.getAttribute('href'),
        'https://example.test/source',
      );
      assert.equal(await source.getAttribute('rel'), 'noopener noreferrer');
      await page.screenshot({
        path: resolve(output, `results-${theme}-${width}.png`),
        fullPage: true,
      });
    }
  }
  choiceFailure = true;
  await results
    .getByRole('button', { name: '이 답변으로 계속', exact: true })
    .nth(1)
    .click();
  await results.getByRole('alert').waitFor();
  assert.equal(comparison.chosenMessageId, null);
  choiceFailure = false;
  await results
    .getByRole('button', { name: '이 답변으로 계속', exact: true })
    .nth(1)
    .click();
  await results.getByRole('button', { name: '선택됨', exact: true }).waitFor();
  assert.equal(comparison.chosenMessageId, comparison.legs[1].messageId);
  assert.equal(conv.defaultProviderModelId, 'model');
  assert(
    !(await page
      .getByRole('button', { name: '보내기', exact: true })
      .isDisabled()),
  );
  await page.reload();
  await results.getByRole('button', { name: '선택됨', exact: true }).waitFor();
  assert.equal(starts, 1);
  await draft.fill('중지할 질문');
  await open.click();
  await page
    .getByRole('button', { name: '두 모델로 전송', exact: true })
    .click();
  await results.getByRole('button', { name: '비교 중지', exact: true }).click();
  await results.getByText('중지됨', { exact: true }).first().waitFor();
  assert.equal(starts, 2);
  assert(comparison.legs.every((l) => l.status === 'cancelled'));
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
        webOrigin: origin,
        productionRequests,
        starts,
        screenshots: JSON.parse(
          await readFile(resolve(output, 'design-audit.json'), 'utf8'),
        ).length,
        requests: requests.length,
        errors,
        external,
      },
      null,
      2,
    ),
  );
  console.log('R4 comparison browser acceptance passed');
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
