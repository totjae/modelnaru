import { runInNewContext } from 'node:vm';
import { describe, expect, it } from 'vitest';
import { isThemeMode, THEME_STORAGE_KEY, themeScript } from '../app/theme';

function boot(stored: string | null, dark: boolean, blocked = false) {
  const dataset: Record<string, string> = {};
  runInNewContext(themeScript, {
    localStorage: {
      getItem(key: string) {
        expect(key).toBe(THEME_STORAGE_KEY);
        if (blocked) throw new Error('Storage unavailable');
        return stored;
      },
    },
    document: { documentElement: { dataset } },
    matchMedia: () => ({ matches: dark }),
  });
  return dataset;
}

describe('theme before first paint', () => {
  it.each(['light', 'dark', 'paper', 'soft'])(
    'restores explicit %s regardless of OS appearance',
    (mode) => {
      expect(isThemeMode(mode)).toBe(true);
      for (const dark of [false, true])
        expect(boot(mode, dark)).toEqual({ theme: mode, themeMode: mode });
    },
  );

  it.each([null, 'system', 'unknown-theme', 'midnight'])(
    'uses OS appearance for %s',
    (mode) => {
      expect(boot(mode, true)).toEqual({ theme: 'dark', themeMode: 'system' });
      expect(boot(mode, false)).toEqual({
        theme: 'light',
        themeMode: 'system',
      });
    },
  );

  it('falls back without failing when storage is blocked', () => {
    expect(boot('paper', true, true)).toEqual({
      theme: 'dark',
      themeMode: 'system',
    });
    expect(isThemeMode('unknown-theme')).toBe(false);
    expect(isThemeMode('midnight')).toBe(false);
  });
});
