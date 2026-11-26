'use client';
import { useEffect, useRef, useState } from 'react';
import { ChatDialog } from './chat-dialog';
import { checkedJson } from './chat-api';

export function ChatExport({
  conversationId,
  busy,
}: {
  conversationId: string;
  busy: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [format, setFormat] = useState('markdown');
  const [includePrompt, setIncludePrompt] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const request = useRef<AbortController | null>(null);
  useEffect(() => () => request.current?.abort(), []);
  const close = () => {
    request.current?.abort();
    setOpen(false);
    setLoading(false);
  };
  const download = async () => {
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    setLoading(true);
    setError('');
    try {
      const response = await fetch(
        `/api/conversations/${conversationId}/export?format=${format}&includeSystemPrompt=${includePrompt}`,
        {
          cache: 'no-store',
          credentials: 'same-origin',
          signal: controller.signal,
        },
      );
      if (!response.ok) await checkedJson(response);
      const blob = await response.blob();
      controller.signal.throwIfAborted();
      const header = response.headers.get('Content-Disposition') ?? '';
      const encoded = /filename\*=UTF-8''([^;]+)/i.exec(header)?.[1];
      const filename = encoded
        ? decodeURIComponent(encoded)
        : `modelnaru-conversation.${format === 'json' ? 'json' : 'md'}`;
      const url = URL.createObjectURL(blob),
        anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = filename;
      document.body.append(anchor);
      anchor.click();
      anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      close();
    } catch (cause) {
      if (!controller.signal.aborted)
        setError(
          cause instanceof Error
            ? cause.message
            : '내보내기에 실패했습니다. 다시 시도하세요.',
        );
    } finally {
      if (request.current === controller) setLoading(false);
    }
  };
  return (
    <>
      <button
        className="panel-toggle"
        type="button"
        aria-haspopup="dialog"
        disabled={busy}
        onClick={() => {
          setFormat('markdown');
          setIncludePrompt(false);
          setError('');
          setOpen(true);
        }}
      >
        내보내기
      </button>
      {open && (
        <ChatDialog label="대화 내보내기" onClose={close}>
          <div className="chat-export">
            <h2>대화 내보내기</h2>
            <p>
              현재 선택 경로의 전체 메시지를 내려받습니다. 첨부는 파일 정보만
              포함합니다.
            </p>
            <label>
              파일 형식
              <select
                aria-label="내보내기 파일 형식"
                value={format}
                disabled={loading}
                onChange={(e) => setFormat(e.target.value)}
              >
                <option value="markdown">Markdown (.md)</option>
                <option value="json">JSON (.json)</option>
              </select>
            </label>
            <label className="chat-export-prompt">
              <input
                type="checkbox"
                checked={includePrompt}
                disabled={loading}
                onChange={(e) => setIncludePrompt(e.target.checked)}
              />
              시스템 프롬프트 포함
            </label>
            {busy && (
              <p role="status">답변 생성이 끝난 후 내려받을 수 있습니다.</p>
            )}
            {error && <p role="alert">{error}</p>}
            <div className="dialog-actions">
              <button type="button" onClick={close}>
                취소
              </button>
              <button
                type="button"
                disabled={loading || busy}
                onClick={() => void download()}
              >
                {loading ? '준비 중…' : '파일 내려받기'}
              </button>
            </div>
          </div>
        </ChatDialog>
      )}
    </>
  );
}
