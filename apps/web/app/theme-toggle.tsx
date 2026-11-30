'use client';

import { useEffect, useState, type ChangeEvent } from 'react';
import {
  isThemeMode,
  THEME_OPTIONS,
  THEME_STORAGE_KEY,
  type ThemeMode,
} from './theme';

function applyTheme(mode: ThemeMode): void {
  const resolved =
    mode === 'system'
      ? window.matchMedia('(prefers-color-scheme: dark)').matches
        ? 'dark'
        : 'light'
      : mode;
  document.documentElement.dataset.theme = resolved;
  document.documentElement.dataset.themeMode = mode;
}

function storedTheme(): ThemeMode {
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    return isThemeMode(stored) ? stored : 'system';
  } catch {
    return 'system';
  }
}

export function ThemeToggle({ inline = false }: { inline?: boolean }) {
  const [mode, setMode] = useState<ThemeMode>('system');

  useEffect(() => {
    const initialMode = storedTheme();
    setMode(initialMode);
    applyTheme(initialMode);

    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const updateSystemTheme = () => {
      if (storedTheme() === 'system') {
        applyTheme('system');
      }
    };
    media.addEventListener('change', updateSystemTheme);
    return () => media.removeEventListener('change', updateSystemTheme);
  }, []);

  function changeTheme(event: ChangeEvent<HTMLSelectElement>) {
    const nextMode = event.target.value;
    if (!isThemeMode(nextMode)) return;
    setMode(nextMode);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, nextMode);
    } catch {
      // The selected theme still applies for this page when storage is blocked.
    }
    applyTheme(nextMode);
  }

  return (
    <label className={`theme-control${inline ? ' theme-control-inline' : ''}`}>
      <span>테마</span>
      <select value={mode} onChange={changeTheme} aria-label="화면 테마">
        {THEME_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}
