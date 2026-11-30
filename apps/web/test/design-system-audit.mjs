// Inspect the rendered surfaces visited by the existing browser acceptance flows.
import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import { resolve, basename } from 'node:path';

export function installDesignAudit(page, output) {
  const captures = [];
  const screenshot = page.screenshot.bind(page);
  page.screenshot = async (options) => {
    // Sample settled theme/hover colors, not an intermediate transition frame.
    await page.evaluate(async () => {
      await new Promise((resolve) => requestAnimationFrame(resolve));
      await Promise.all(
        document
          .getAnimations()
          .filter((a) => Number.isFinite(a.effect?.getTiming().iterations))
          .map((a) => a.finished.catch(() => {})),
      );
    });
    const result = await page.evaluate(() => {
      const issues = [],
        seen = new Set();
      const theme = document.documentElement.dataset.theme;
      // UI-T3 defines explicit style variants; the original matte rules remain.
      const style = {
        paper: { control: 4, cardMin: 6, cardMax: 6, panel: 8 },
        soft: { control: 16, cardMin: 24, cardMax: 24, panel: 24 },
      }[theme] ?? { control: 8, cardMin: 12, cardMax: 16, panel: 16 };
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = 1;
      const context = canvas.getContext('2d', { willReadFrequently: true });
      const colors = new Map();
      const rgba = (value) => {
        if (!colors.has(value)) {
          context.clearRect(0, 0, 1, 1);
          context.fillStyle = value;
          context.fillRect(0, 0, 1, 1);
          const c = [...context.getImageData(0, 0, 1, 1).data];
          colors.set(value, [c[0], c[1], c[2], c[3] / 255]);
        }
        return colors.get(value);
      };
      const blend = (fg, bg) =>
        fg.slice(0, 3).map((v, i) => v * fg[3] + bg[i] * (1 - fg[3]));
      const background = (el) => {
        if (!el) return [255, 255, 255];
        const c = rgba(getComputedStyle(el).backgroundColor);
        return c[3] === 1
          ? c.slice(0, 3)
          : blend(c, background(el.parentElement));
      };
      const luminance = (c) =>
        c
          .map((v) => {
            v /= 255;
            return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
          })
          .reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
      const contrast = (a, b) => {
        const x = luminance(a),
          y = luminance(b);
        return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
      };
      const identify = (el) =>
        `${el.tagName.toLowerCase()}${el.id ? '#' + el.id : ''}${typeof el.className === 'string' && el.className ? '.' + el.className.trim().split(/\s+/).join('.') : ''}`;
      const report = (el, rule, value) => {
        const selector = identify(el),
          text = (
            el.getAttribute('aria-label') ||
            el.getAttribute('title') ||
            el.textContent ||
            ''
          )
            .trim()
            .replace(/\s+/g, ' ')
            .slice(0, 60);
        const key = JSON.stringify([selector, rule, value, text]);
        if (seen.has(key)) return;
        seen.add(key);
        issues.push({
          selector,
          parent: identify(el.parentElement ?? el),
          text,
          rule,
          value,
        });
      };
      const visible = (el) =>
        el.checkVisibility({ checkVisibilityCSS: true }) &&
        !el.closest(
          '.sr-only, .visually-hidden, [aria-hidden="true"], .showcase-preview',
        );
      for (const el of document.querySelectorAll('body *')) {
        if (!visible(el)) continue;
        const css = getComputedStyle(el),
          rect = el.getBoundingClientRect();
        const disabled =
          el.matches(':disabled') ||
          el.closest('[inert]') ||
          Number(css.opacity) < 1;
        const control = el.matches(
          'button, select, input:not([type="hidden"]):not([type="checkbox"]):not([type="radio"]), textarea, summary',
        );
        const checkboxLabel =
          el.matches('label') &&
          el.querySelector('input[type="checkbox"],input[type="radio"]');
        if (el.matches('.chat-toolbar > button')) {
          const range = document.createRange();
          range.selectNodeContents(el);
          const content = range.getBoundingClientRect();
          if (content.left < rect.left - 1 || content.right > rect.right + 1)
            report(el, 'toolbar-label-contained', {
              button: rect.width,
              content: content.width,
            });
        }
        const text = [...el.childNodes].some(
          (n) => n.nodeType === Node.TEXT_NODE && n.textContent.trim(),
        );
        if (
          (control || checkboxLabel) &&
          !el.closest('.composer textarea') &&
          (rect.width < 43.9 || rect.height < 43.9)
        )
          report(el, 'target-44', {
            width: Math.round(rect.width * 10) / 10,
            height: Math.round(rect.height * 10) / 10,
          });
        if (text && parseFloat(css.fontSize) < 12)
          report(el, 'text-min-12', css.fontSize);
        if (
          el.matches(
            '.n11-admin .section-heading h2,.n11-entry .auth-card h2,.workspace-empty h2,.chat-welcome h2',
          ) &&
          (parseFloat(css.fontSize) < 24 ||
            parseFloat(css.fontSize) > 28 ||
            Number(css.fontWeight) !== 600)
        )
          report(el, 'screen-title-24-28-600', {
            size: css.fontSize,
            weight: css.fontWeight,
          });
        if (
          el.matches(
            '.chat-confirm-dialog h2,.chat-confirm-dialog .modal-card h3',
          ) &&
          (parseFloat(css.fontSize) > 20 ||
            parseFloat(css.fontSize) < 18 ||
            Number(css.fontWeight) !== 600)
        )
          report(el, 'panel-title-18-20-600', {
            size: css.fontSize,
            weight: css.fontWeight,
          });
        if (control && text && Number(css.fontWeight) > 600)
          report(el, 'control-weight-600', css.fontWeight);
        if (
          control &&
          el.tagName !== 'SUMMARY' &&
          (text ||
            el.matches('input, select, textarea') ||
            el.innerText?.trim()) &&
          !el.matches('input[type="range"]') &&
          parseFloat(css.fontSize) < 14
        )
          report(el, 'control-text-min-14', css.fontSize);
        if (
          control &&
          !el.matches('input[type="range"]') &&
          parseFloat(css.borderTopLeftRadius) > style.control
        )
          report(
            el,
            `control-radius-${style.control}`,
            css.borderTopLeftRadius,
          );
        if (
          el.matches('input,select,textarea') &&
          !el.labels?.length &&
          !el.getAttribute('aria-label') &&
          !el.getAttribute('aria-labelledby')
        )
          report(el, 'field-name', 'Missing label or accessible name');
        if (text && !disabled && !el.closest('svg')) {
          const bg = background(el),
            fg = blend(rgba(css.color), bg),
            ratio = contrast(fg, bg);
          const large =
            parseFloat(css.fontSize) >= 24 ||
            (parseFloat(css.fontSize) >= 18.66 &&
              Number(css.fontWeight) >= 700);
          if (ratio + 0.01 < (large ? 3 : 4.5))
            report(el, 'text-contrast', {
              ratio: Math.round(ratio * 100) / 100,
              color: css.color,
              background: bg,
            });
        }
        if (
          el.matches(
            'input:not([type="range"]):not([type="checkbox"]):not([type="radio"]):not([type="hidden"]),select,textarea',
          ) &&
          !disabled &&
          !el.closest('.composer')
        ) {
          const bg = background(el),
            border = blend(rgba(css.borderTopColor), bg),
            ratio = contrast(border, bg);
          if (parseFloat(css.borderTopWidth) < 1 || ratio + 0.01 < 3)
            report(el, 'field-boundary', {
              ratio: Math.round(ratio * 100) / 100,
              border: css.borderTopColor,
            });
        }
        if (
          el.matches('dialog[open]') &&
          !el.matches('.chat-settings-drawer')
        ) {
          if (parseFloat(css.borderRadius) !== style.panel)
            report(el, `dialog-radius-${style.panel}`, css.borderRadius);
          if (rect.height > innerHeight * 0.85 + 1)
            report(el, 'dialog-max-85dvh', Math.round(rect.height));
        }
        if (
          el.matches(
            '.auth-card,.guest-demo-card,.parameter-item,.provider-create-form,.usage-summary-grid',
          ) &&
          (parseFloat(css.borderRadius) < style.cardMin ||
            parseFloat(css.borderRadius) > style.cardMax)
        )
          report(
            el,
            `card-radius-${style.cardMin}-${style.cardMax}`,
            css.borderRadius,
          );
        if (css.backgroundImage.includes('gradient'))
          report(el, 'matte-no-gradient', css.backgroundImage);
        if (css.backdropFilter !== 'none')
          report(el, 'matte-no-blur', css.backdropFilter);
      }
      return {
        theme: document.documentElement.dataset.theme,
        width: innerWidth,
        height: innerHeight,
        issues,
      };
    });
    captures.push({ name: basename(options?.path ?? 'screen'), ...result });
    await writeFile(
      resolve(output, 'design-audit.json'),
      JSON.stringify(captures, null, 2),
    );
    return screenshot(options);
  };
  return {
    finish() {
      const issues = captures.flatMap((c) =>
        c.issues.map((issue) => ({ screen: c.name, ...issue })),
      );
      if (process.env.MODELNARU_DESIGN_AUDIT !== 'report')
        assert.equal(
          issues.length,
          0,
          `Design system violations: ${JSON.stringify(issues.slice(0, 12))}`,
        );
    },
  };
}
