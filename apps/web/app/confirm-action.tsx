'use client';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChatDialog } from './chat-dialog';

export function useConfirmAction() {
  const [prompt, setPrompt] = useState<{
    message: string;
    action: string;
  } | null>(null);
  const resolver = useRef<((accepted: boolean) => void) | null>(null);
  useEffect(
    () => () => {
      resolver.current?.(false);
      resolver.current = null;
    },
    [],
  );
  const choose = (accepted: boolean) => {
    const resolve = resolver.current;
    resolver.current = null;
    setPrompt(null);
    resolve?.(accepted);
  };
  const confirm = (message: string, action = '삭제') => {
    if (resolver.current) return Promise.resolve(false);
    return new Promise<boolean>((resolve) => {
      resolver.current = resolve;
      setPrompt({ message, action });
    });
  };
  const confirmation = prompt
    ? createPortal(
        <ChatDialog
          label={`${prompt.action} 확인`}
          onClose={() => choose(false)}
        >
          <h2>{prompt.action}하시겠어요?</h2>
          <p className="confirmation-description">{prompt.message}</p>
          <div
            className={`dialog-actions${prompt.action === '재생성' ? ' regeneration-confirm-actions' : ''}`}
          >
            <button type="button" onClick={() => choose(false)}>
              취소
            </button>
            <button
              type="button"
              className={prompt.action === '삭제' ? 'danger-button' : undefined}
              onClick={() => choose(true)}
            >
              {prompt.action}
            </button>
          </div>
        </ChatDialog>,
        document.body,
      )
    : null;
  return { confirm, confirmation };
}
