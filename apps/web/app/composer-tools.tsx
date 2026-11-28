'use client';
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { ChatIcon } from './chat-icons';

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
  kind,
}: {
  id: string;
  label: string;
  onCollapse: () => void;
  children: ReactNode;
  disabled?: boolean;
  kind?: 'reasoning' | 'template' | 'comparison';
}) {
  const ref = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const panel = ref.current;
    const composer = panel?.closest('.chat-main')?.querySelector('.composer');
    if (!kind || !panel || !composer) return;
    const viewport = window.visualViewport;
    const position = () => {
      const rect = composer.getBoundingClientRect();
      const top = (viewport?.offsetTop ?? 0) + 12;
      const left = (viewport?.offsetLeft ?? 0) + 12;
      const right = left + (viewport?.width ?? innerWidth) - 24;
      const bottom = top + (viewport?.height ?? innerHeight) - 24;
      const width = Math.min(
        kind === 'reasoning' ? 360 : kind === 'template' ? 440 : 480,
        rect.width,
        right - left,
      );
      const comparisonTop =
        kind === 'comparison'
          ? composer
              .closest('.chat-main')
              ?.querySelector('.comparison-composer')
              ?.getBoundingClientRect().top
          : undefined;
      const anchorTop =
        comparisonTop !== undefined && comparisonTop - top >= 248
          ? comparisonTop
          : rect.top;
      const edge = anchorTop - top >= 248 ? anchorTop - 8 : bottom;
      panel.style.width = `${width}px`;
      panel.style.left = `${Math.max(left, Math.min(kind === 'template' ? rect.left : rect.right - width, right - width))}px`;
      panel.style.maxHeight = `${Math.min(560, edge - top)}px`;
      panel.style.top = `${Math.max(top, edge - panel.getBoundingClientRect().height)}px`;
    };
    const observer = new ResizeObserver(position);
    observer.observe(composer);
    observer.observe(panel);
    observer.observe(composer.closest('.chat-main')!);
    window.addEventListener('resize', position);
    viewport?.addEventListener('resize', position);
    viewport?.addEventListener('scroll', position);
    position();
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', position);
      viewport?.removeEventListener('resize', position);
      viewport?.removeEventListener('scroll', position);
    };
  }, [kind]);
  useEffect(() => {
    if (!kind || disabled) return;
    const outside = (event: PointerEvent) => {
      const target = event.target;
      if (
        target instanceof Element &&
        !ref.current?.contains(target) &&
        target.closest('[aria-controls]')?.getAttribute('aria-controls') !== id
      )
        onCollapse();
    };
    document.addEventListener('pointerdown', outside);
    return () => document.removeEventListener('pointerdown', outside);
  }, [kind, disabled, id, onCollapse]);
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
      className={`composer-tool-panel${kind ? ` composer-tool-floating composer-tool-${kind}` : ''}`}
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
          title={`${label} 접기`}
          className={kind ? 'composer-tool-close' : undefined}
        >
          {kind ? <ChatIcon name="close" /> : '접기'}
        </button>
      </header>
      {children}
    </section>
  );
}
