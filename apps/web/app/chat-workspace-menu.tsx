'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ChatIcon } from './chat-icons';
import { ThemeToggle } from './theme-toggle';

export function ChatWorkspaceMenu({
  accountName,
  isGuest,
  onLogout,
  loggingOut,
  account = false,
  children,
}: {
  accountName: string;
  isGuest: boolean;
  onLogout: () => void;
  loggingOut: boolean;
  account?: boolean;
  children?: ReactNode;
}) {
  const ref = useRef<HTMLDetailsElement>(null);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const closeOutside = (event: PointerEvent) => {
      if (event.target instanceof Node && !ref.current?.contains(event.target))
        ref.current?.removeAttribute('open');
    };
    document.addEventListener('pointerdown', closeOutside);
    return () => document.removeEventListener('pointerdown', closeOutside);
  }, []);

  return (
    <details
      ref={ref}
      className={`workspace-menu${account ? ' workspace-account-menu' : ''}`}
      onToggle={(event) => setOpen(event.currentTarget.open)}
      onBlur={(event) => {
        if (
          !event.currentTarget.contains(event.relatedTarget) &&
          !event.currentTarget.querySelector('dialog[open]')
        )
          event.currentTarget.open = false;
      }}
      onKeyDown={(event) => {
        if (
          event.key === 'Escape' &&
          !event.defaultPrevented &&
          !(event.target as HTMLElement).closest('dialog')
        ) {
          event.preventDefault();
          event.stopPropagation();
          event.currentTarget.open = false;
          event.currentTarget.querySelector('summary')?.focus();
        }
      }}
    >
      <summary
        aria-label={account ? '계정 메뉴' : '대화 더보기'}
        title={account ? `${accountName} · 계정 메뉴` : '대화 더보기'}
      >
        {account ? (
          <>
            <span className="workspace-avatar" aria-hidden="true">
              {Array.from(accountName)[0] || 'U'}
            </span>
            <span className="workspace-account-label">
              <strong>{accountName}</strong>
              <small>
                {isGuest ? '임시 게스트 · 테마' : '테마 · 로그아웃'}
              </small>
            </span>
          </>
        ) : (
          <ChatIcon name="more" />
        )}
      </summary>
      <div className="workspace-menu-panel">
        {children}
        <p className="workspace-menu-identity">{accountName}</p>
        {open && <ThemeToggle inline />}
        <button
          className="quiet-button"
          type="button"
          onClick={onLogout}
          disabled={loggingOut}
        >
          {loggingOut ? '처리 중…' : '로그아웃'}
        </button>
      </div>
    </details>
  );
}
