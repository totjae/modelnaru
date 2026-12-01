// Authorized production acceptance using only the disposable smoke user.
// Credentials stay in process/browser memory and the server's private fixture file.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { installDesignAudit } from '../apps/web/test/design-system-audit.mjs';

const host = 'mihoservice_server';
const work = '/home/totquf4171/modelnaru-git/tmp/ui-df-deploy-20261201';
const origin = 'https://chat.mihoservice.xyz';
const output = resolve('tmp/ui-df-deployment-browser');
await mkdir(output, { recursive: true });
const fixture = JSON.parse(
  execFileSync('ssh', [host, `cat ${work}/browser-fixture.json`], {
    encoding: 'utf8',
  }),
);
assert(
  fixture.username.startsWith('ui_smoke_') &&
    fixture.marker.startsWith('uicheck'),
);
const { chromium } = await import(
  pathToFileURL(process.env.MODELNARU_BROWSER_MODULE).href
);
const browser = await chromium.launch({ channel: 'msedge', headless: true });
const context = await browser.newContext({
  viewport: { width: 1440, height: 900 },
});
await context.grantPermissions(['clipboard-read', 'clipboard-write'], {
  origin,
});
const page = await context.newPage();
const audit = installDesignAudit(page, output);
const errors = [],
  external = [];
let passed = false,
  captures = 0;
page.on('pageerror', (e) => errors.push(e.message));
page.on('request', (r) => {
  if (!r.url().startsWith(origin + '/') && !r.url().startsWith('data:'))
    external.push(new URL(r.url()).origin);
});
const capture = async (name) => {
  await page.screenshot({
    path: resolve(output, name + '.png'),
    fullPage: true,
  });
  captures++;
};
const checkPanel = async (panel, maxWidth) => {
  await panel.waitFor();
  assert(
    await panel.evaluate((element, limit) => {
      const r = element.getBoundingClientRect();
      return (
        r.width <= limit &&
        r.top >= 11 &&
        r.left >= 11 &&
        r.bottom <= innerHeight - 11 &&
        r.right <= innerWidth - 11
      );
    }, maxWidth),
  );
};
try {
  await page.goto(origin);
  await page.getByLabel('사용자 ID', { exact: true }).fill(fixture.username);
  await page.getByLabel('비밀번호', { exact: true }).fill(fixture.password);
  await page.getByRole('button', { name: '로그인', exact: true }).click();
  const question = page.locator('.chat-message.user').first();
  await question.waitFor();
  assert((await question.innerText()).includes(fixture.marker));
  await question
    .getByRole('button', { name: '메시지 복사', exact: true })
    .click();
  assert.equal(
    await page.evaluate(() => navigator.clipboard.readText()),
    fixture.marker,
  );
  await question
    .getByRole('button', { name: '메시지 수정', exact: true })
    .click();
  const editor = question.getByRole('textbox', {
    name: '사용자 메시지 수정 내용',
  });
  assert.equal(await editor.inputValue(), fixture.marker);
  await editor.fill('취소할 시험 수정');
  await question.getByRole('button', { name: '취소', exact: true }).click();
  const reasoning = page.getByRole('region', {
    name: '추론 설정',
    exact: true,
  });
  for (const theme of ['light', 'dark', 'paper', 'soft']) {
    await page.evaluate((t) => {
      document.documentElement.dataset.theme = t;
    }, theme);
    for (const width of [320, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.evaluate(
        () =>
          new Promise((done) =>
            requestAnimationFrame(() => requestAnimationFrame(done)),
          ),
      );
      if (await page.locator('.chat-main').isHidden())
        await page
          .getByRole('button', { name: '대화로 돌아가기', exact: true })
          .click();
      assert.equal(await page.locator('.user-header').count(), 0);
      assert.deepEqual(
        await page.evaluate(() => ({
          top: document.querySelector('.chat-toolbar').getBoundingClientRect()
            .top,
          toolbar: document
            .querySelector('.chat-toolbar')
            .getBoundingClientRect().height,
          input: document
            .querySelector('.composer textarea')
            .getBoundingClientRect().height,
          status: document.querySelector('.job-status').getBoundingClientRect()
            .height,
        })),
        { top: 0, toolbar: 56, input: 56, status: 0 },
      );
      const more = page.getByLabel('대화 더보기', { exact: true });
      await page.locator('.composer textarea').fill('테마 전환 중 유지할 초안');
      await more.click();
      const workspaceMenu = page.locator('.chat-toolbar .workspace-menu-panel');
      await workspaceMenu
        .getByLabel('화면 테마', { exact: true })
        .selectOption(theme);
      assert.deepEqual(
        await workspaceMenu
          .getByLabel('화면 테마', { exact: true })
          .locator('option')
          .evaluateAll((es) => es.map((e) => e.value)),
        ['system', 'light', 'dark', 'paper', 'soft'],
      );
      assert.equal(
        await workspaceMenu
          .getByRole('button', { name: '로그아웃', exact: true })
          .isVisible(),
        true,
      );
      await checkPanel(workspaceMenu, 240);
      await capture(`workspace-menu-${theme}-${width}`);
      await more.press('Escape');
      assert(await more.evaluate((el) => el === document.activeElement));
      assert.equal(
        await page.locator('.composer textarea').inputValue(),
        '테마 전환 중 유지할 초안',
      );
      await page.locator('.composer textarea').fill('');
      await capture(`chat-${theme}-${width}`);
      await page.getByRole('button', { name: '설정', exact: true }).click();
      const compactSettings = page.getByRole('dialog', { name: '대화 설정' });
      const compactMax = compactSettings.locator('.parameter-item').filter({
        has: page.getByText('최대 출력 토큰', { exact: true }),
      });
      assert.equal(
        await compactMax.locator('input[type=number]').inputValue(),
        '64',
      );
      assert.equal(
        await compactMax.locator('.parameter-help').getAttribute('open'),
        null,
      );
      await compactMax.locator('summary').click();
      await compactMax.locator('summary').click();
      assert.equal(
        await compactMax.locator('input[type=number]').inputValue(),
        '64',
      );
      const compactTemperature = compactSettings
        .locator('.parameter-item')
        .filter({
          has: page.getByText('Temperature', { exact: true }),
        });
      assert.equal(
        await compactTemperature.locator('input[type=number]').isVisible(),
        false,
      );
      assert(
        await compactSettings
          .locator('.settings-checkbox-row')
          .evaluate((el) => {
            const r = el.getBoundingClientRect(),
              text = el.lastElementChild.getBoundingClientRect();
            return text.top >= r.top + 11 && text.bottom <= r.bottom - 11;
          }),
      );
      await capture(`compact-settings-${theme}-${width}`);
      await page
        .getByRole('button', { name: '설정 닫기', exact: true })
        .click();
      assert(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
      await page.locator('.composer .model-picker-trigger').click();
      const menu = page.getByRole('region', { name: '모델 검색과 즐겨찾기' });
      await menu.getByLabel('모델 검색', { exact: true }).fill('ui-smoke-a');
      assert.equal(await menu.locator('li').count(), 1);
      await menu
        .getByRole('button', { name: '필터 초기화', exact: true })
        .click();
      assert.equal(await menu.locator('li').count(), 2);
      await checkPanel(menu, 400);
      await capture(`models-${theme}-${width}`);
      await menu.getByRole('button', { name: '닫기', exact: true }).click();
      await page.locator('.composer .reasoning-trigger').click();
      await reasoning
        .getByRole('radio', { name: '커스텀', exact: true })
        .check();
      const direct = reasoning.getByLabel('직접 전송할 추론값', {
        exact: true,
      });
      if (await direct.isHidden())
        await reasoning.getByText('고급 설정', { exact: true }).click();
      await direct.fill('');
      await reasoning.getByRole('slider', { name: '추론량' }).press('End');
      // Clearing an existing override removes the details' controlled open state.
      if (await direct.isHidden())
        await reasoning.getByText('고급 설정', { exact: true }).click();
      await direct.fill('ultra');
      assert(
        await reasoning.getByRole('slider', { name: '추론량' }).isDisabled(),
      );
      assert.equal(
        await reasoning
          .getByLabel('출력 한도 전송 방식', { exact: true })
          .count(),
        0,
      );
      await checkPanel(reasoning, 400);
      await capture(`reasoning-${theme}-${width}`);
      await reasoning
        .getByRole('button', { name: '적용', exact: true })
        .click();
    }
    await page.setViewportSize({ width: 1024, height: 900 });
    if (await page.locator('.chat-sidebar').isHidden())
      await page
        .getByRole('button', { name: '대화 목록', exact: true })
        .click();
    assert(
      await page
        .locator('.conversation-list-item')
        .evaluateAll(
          (elements) =>
            elements.length > 0 &&
            elements.every(
              (el) => Math.abs(el.getBoundingClientRect().height - 62) <= 1,
            ),
        ),
    );
    const account = page.getByLabel('계정 메뉴', { exact: true });
    await account.click();
    assert.equal(
      await page
        .locator('.workspace-account-menu')
        .getByLabel('화면 테마', { exact: true })
        .inputValue(),
      theme,
    );
    await capture(`account-menu-${theme}`);
    await account.press('Escape');
    await page.getByLabel('대화 더보기', { exact: true }).click();
    const exportButton = page.getByRole('button', {
      name: '내보내기',
      exact: true,
    });
    await exportButton.click();
    const exportDialog = page.getByRole('dialog', {
      name: '대화 내보내기',
      exact: true,
    });
    await capture(`export-menu-${theme}`);
    await exportDialog.press('Escape');
    assert(await exportButton.evaluate((el) => el === document.activeElement));
    await exportButton.press('Escape');
    await page.getByRole('button', { name: '설정', exact: true }).click();
    const conversationSettings = page.getByRole('dialog', {
      name: '대화 설정',
    });
    const outputTransport = conversationSettings.getByLabel(
      '출력 한도 전송 방식',
      { exact: true },
    );
    assert.equal(await outputTransport.inputValue(), 'max_completion_tokens');
    await outputTransport.selectOption('max_tokens');
    await capture(`output-token-${theme}`);
    await conversationSettings
      .getByRole('button', { name: '설정 저장', exact: true })
      .click();
    await conversationSettings.waitFor({ state: 'detached' });
    await page.getByRole('button', { name: '설정', exact: true }).click();
    assert.equal(await outputTransport.inputValue(), 'max_tokens');
    await outputTransport.selectOption('max_completion_tokens');
    await conversationSettings
      .getByRole('button', { name: '설정 저장', exact: true })
      .click();
    await conversationSettings.waitFor({ state: 'detached' });
    await page.getByRole('button', { name: '설정', exact: true }).click();
    await page.locator('.composer .model-picker-trigger').click();
    await capture(`both-panels-${theme}`);
    await page
      .locator('.model-picker-menu')
      .getByRole('button', { name: '닫기', exact: true })
      .click();
    await page.locator('.composer .reasoning-trigger').click();
    await checkPanel(reasoning, 400);
    await capture(`both-panels-reasoning-${theme}`);
    await reasoning
      .getByRole('button', { name: '추론 설정 접기', exact: true })
      .click();
    await page.getByRole('button', { name: '설정 닫기', exact: true }).click();
    const compare = page.getByRole('button', {
      name: '두 모델 비교',
      exact: true,
    });
    assert.equal(await compare.locator('svg').count(), 1);
    await page.locator('.composer textarea').fill('전송하지 않을 비교 UI 검사');
    await compare.click();
    const comparison = page.getByRole('region', {
      name: '비교 작성 모드',
      exact: true,
    });
    await comparison.waitFor();
    await capture(`comparison-${theme}`);
    assert.equal(await page.getByRole('dialog').count(), 0);
    await comparison.locator('.reasoning-trigger').first().click();
    const settings = page.getByRole('region', {
      name: '모델 A 설정',
      exact: true,
    });
    await checkPanel(settings, 480);
    await capture(`comparison-settings-${theme}`);
    await settings.getByRole('button', { name: '취소', exact: true }).click();
    await comparison
      .getByRole('button', { name: '일반 작성으로', exact: true })
      .click();
    await page.locator('.composer textarea').fill('');
  }
  await page.getByRole('button', { name: '템플릿', exact: true }).click();
  const template = page.getByRole('region', {
    name: '템플릿 선택',
    exact: true,
  });
  await template.waitFor();
  await checkPanel(template, 400);
  assert(
    await template.evaluate((el) => {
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
      return (
        Math.abs(panel.right - composer.right) <= 1 &&
        refresh.bottom <= search.top &&
        Math.abs(refresh.right - search.right) <= 1
      );
    }),
  );
  await capture('template-compact');
  assert.equal(await page.getByRole('dialog').count(), 0);
  await template.getByRole('button', { name: '취소', exact: true }).click();
  await page.getByRole('button', { name: '답변 재생성', exact: true }).click();
  const confirmation = page.getByRole('dialog', { name: '재생성 확인' });
  assert.deepEqual(
    await confirmation.locator('.dialog-actions button').allTextContents(),
    ['취소', '재생성'],
  );
  assert(
    await confirmation
      .locator('.dialog-actions')
      .evaluate(
        (el) =>
          Math.abs(
            el.lastElementChild.getBoundingClientRect().right -
              el.getBoundingClientRect().right,
          ) <= 1,
      ),
  );
  await capture('regeneration-confirm');
  await confirmation.getByRole('button', { name: '취소', exact: true }).click();
  await page.reload();
  await page.locator('.composer .reasoning-trigger').waitFor();
  assert.equal(
    await page.evaluate(() => document.documentElement.dataset.theme),
    'soft',
  );
  assert.match(
    await page
      .locator('.composer .reasoning-trigger')
      .getAttribute('aria-label'),
    /디폴트/,
  );
  await page.getByLabel('대화 더보기', { exact: true }).click();
  await page.getByRole('button', { name: '로그아웃', exact: true }).click();
  await page
    .getByRole('heading', { name: '사용자 로그인', exact: true })
    .waitFor();
  await page.getByLabel('사용자 ID', { exact: true }).fill(fixture.username);
  await page.getByLabel('비밀번호', { exact: true }).fill(fixture.password);
  await page.getByRole('button', { name: '로그인', exact: true }).click();
  await question.waitFor();
  assert((await question.innerText()).includes(fixture.marker));
  audit.finish();
  assert.deepEqual(errors, []);
  assert.deepEqual(external, []);
  passed = true;
} catch (error) {
  await capture('failure').catch(() => {});
  // Do not print a Playwright call log containing typed credentials.
  await writeFile(
    resolve(output, 'failure.txt'),
    error instanceof assert.AssertionError
      ? error.message
      : 'Browser interaction failed: ' +
          String(error.message)
            .replaceAll(fixture.password, '[redacted]')
            .replaceAll(fixture.username, '[fixture]')
            .slice(0, 1600),
  );
  process.exitCode = 1;
} finally {
  await browser.close();
  const result = JSON.stringify({
    passed,
    marker: fixture.marker,
    captures,
    errors,
    external,
  });
  await writeFile(resolve(output, 'result.json'), result);
  execFileSync(
    'ssh',
    [
      host,
      `umask 077; cat > ${work}/browser-result.next; mv ${work}/browser-result.next ${work}/browser-result.json`,
    ],
    { input: result, windowsHide: true },
  );
  console.log(
    JSON.stringify({
      passed,
      captures,
      pageErrors: errors.length,
      externalRequests: external.length,
    }),
  );
}
