'use client';
import { useEffect, useRef, useState, type ReactNode } from 'react';

export interface ToolDraft<T = unknown> {
  value: T;
  dirty: boolean;
  revision: string;
}
export type ToolMemory = Map<string, ToolDraft>;
export const hasToolDraft = (memory: ToolMemory, conversation: string) =>
  [...memory].some(
    ([key, entry]) => key.startsWith(`${conversation}:`) && entry.dirty,
  );
export function hasToolError(memory: ToolMemory, prefix: string) {
  return [...memory].some(([key, entry]) => {
    if (
      !key.startsWith(prefix) ||
      !entry.value ||
      typeof entry.value !== 'object'
    )
      return false;
    const value = entry.value as { error?: string; message?: string };
    return !!(value.error || value.message);
  });
}
export function clearToolDrafts(memory: ToolMemory, conversation: string) {
  for (const key of memory.keys())
    if (key.startsWith(`${conversation}:`)) memory.delete(key);
}

export function useToolDraft<T>(
  memory: ToolMemory,
  draftKey: string,
  revision: string,
  initial: () => T,
  notify: () => void,
) {
  const [entry, setEntry] = useState<ToolDraft<T>>(() => {
    const saved = memory.get(draftKey) as ToolDraft<T> | undefined;
    return saved && (saved.dirty || saved.revision === revision)
      ? saved
      : { value: initial(), dirty: false, revision };
  });
  const latest = useRef(entry);
  latest.current = entry;
  const update = (value: T | ((previous: T) => T), dirty = true) => {
    const current = latest.current;
    const next = {
      value:
        typeof value === 'function'
          ? (value as (previous: T) => T)(current.value)
          : value,
      dirty,
      revision: current.revision,
    };
    latest.current = next;
    memory.set(draftKey, next);
    setEntry(next);
    notify();
  };
  const reset = () => {
    const next = { value: initial(), dirty: false, revision };
    latest.current = next;
    memory.set(draftKey, next);
    setEntry(next);
    notify();
  };
  const rebase = () => {
    const next = { ...latest.current, revision };
    latest.current = next;
    memory.set(draftKey, next);
    setEntry(next);
    notify();
  };
  return {
    ...entry,
    update,
    reset,
    rebase,
    stale: entry.revision !== revision,
  };
}

export function ComposerPanel({
  id,
  label,
  onCollapse,
  children,
  disabled = false,
}: {
  id: string;
  label: string;
  onCollapse: () => void;
  children: ReactNode;
  disabled?: boolean;
}) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    ref.current
      ?.querySelector<HTMLElement>(
        'input:not(:disabled),select:not(:disabled),textarea:not(:disabled)',
      )
      ?.focus({ preventScroll: true });
    return () => {
      if (previous?.isConnected) previous.focus({ preventScroll: true });
    };
  }, []);
  return (
    <section
      ref={ref}
      id={id}
      className="composer-tool-panel"
      aria-label={label}
      onKeyDown={(event) => {
        if (
          event.key === 'Escape' &&
          !event.nativeEvent.isComposing &&
          !disabled
        ) {
          event.stopPropagation();
          onCollapse();
        }
      }}
    >
      <header>
        <h2>{label}</h2>
        <button
          type="button"
          disabled={disabled}
          onClick={onCollapse}
          aria-label={`${label} 접기`}
        >
          접기
        </button>
      </header>
      {children}
    </section>
  );
}
