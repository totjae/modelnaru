'use client';
import { useEffect, useRef } from 'react';

// Only form identity is retained; credentials and field values are never copied.
export function markAdminFormSaved(form: HTMLFormElement) {
  form.dispatchEvent(new Event('admin-form-saved', { bubbles: true }));
}
export function useAdminForms() {
  const panel = useRef<HTMLDivElement>(null);
  const dirty = useRef(new Set<HTMLFormElement>());
  const hasChanges = () =>
    [...dirty.current].some((form) => panel.current?.contains(form));
  useEffect(() => {
    const root = panel.current;
    const clear = (event: Event) => {
      if (event.target instanceof HTMLFormElement)
        dirty.current.delete(event.target);
    };
    const leaving = (event: BeforeUnloadEvent) => {
      if (hasChanges()) {
        event.preventDefault();
        event.returnValue = '';
      }
    };
    root?.addEventListener('admin-form-saved', clear);
    root?.addEventListener('reset', clear);
    window.addEventListener('beforeunload', leaving);
    return () => {
      root?.removeEventListener('admin-form-saved', clear);
      root?.removeEventListener('reset', clear);
      window.removeEventListener('beforeunload', leaving);
    };
  }, []);
  return {
    panel,
    hasChanges,
    clear: () => dirty.current.clear(),
    changed: (target: EventTarget) => {
      if (
        target instanceof HTMLInputElement ||
        target instanceof HTMLSelectElement ||
        target instanceof HTMLTextAreaElement
      ) {
        if (target.form) dirty.current.add(target.form);
      }
    },
  };
}
