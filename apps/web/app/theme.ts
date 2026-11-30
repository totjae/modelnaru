export const THEME_OPTIONS = [
  { value: 'system', label: '시스템' },
  { value: 'light', label: '라이트' },
  { value: 'dark', label: '다크' },
  { value: 'paper', label: '페이퍼 스튜디오' },
  { value: 'soft', label: '소프트 포커스' },
] as const;

export type ThemeMode = (typeof THEME_OPTIONS)[number]['value'];
export const THEME_STORAGE_KEY = 'modelnaru-theme';

export function isThemeMode(value: string | null): value is ThemeMode {
  return THEME_OPTIONS.some((option) => option.value === value);
}

// Apply the saved style before first paint, using the same IDs as the selector.
export const themeScript = `(() => {
  try {
    const stored = localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)});
    const modes = ${JSON.stringify(THEME_OPTIONS.map((option) => option.value))};
    const mode = modes.includes(stored) ? stored : 'system';
    const resolved = mode === 'system'
      ? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
      : mode;
    document.documentElement.dataset.theme = resolved;
    document.documentElement.dataset.themeMode = mode;
  } catch {
    document.documentElement.dataset.theme = matchMedia('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light';
    document.documentElement.dataset.themeMode = 'system';
  }
})();`;
