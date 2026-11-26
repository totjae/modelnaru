'use client';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ChatDialog } from './chat-dialog';
import { chatApi } from './chat-api';
import { SafeMarkdown } from './safe-markdown';
import { ChatCitations, type CitationData } from './chat-citations';

interface SearchResult {
  conversationId: string;
  title: string;
  messageId: string;
  role: string;
  status: string;
  modelIdSnapshot: string | null;
  createdAt: string;
  snippet: string;
}
interface SearchPage {
  results: SearchResult[];
  nextCursor: string | null;
}
interface MessageContext {
  conversationId: string;
  title: string;
  targetMessageId: string;
  messages: Array<{
    citations?: CitationData;
    id: string;
    role: string;
    status: string;
    modelIdSnapshot: string | null;
    createdAt: string;
    content: string;
    truncated: boolean;
  }>;
}
const statusLabels: Record<string, string> = {
  completed: '완료',
  failed: '실패',
  cancelled: '중지',
  pending: '대기',
  streaming: '생성 중',
};
export function ChatSearch({
  onClose,
  onOpenConversation,
}: {
  onClose: () => void;
  onOpenConversation: (id: string) => void;
}) {
  const [query, setQuery] = useState(''),
    [searched, setSearched] = useState('');
  const [page, setPage] = useState<SearchPage | null>(null),
    [context, setContext] = useState<MessageContext | null>(null);
  const [loading, setLoading] = useState(false),
    [error, setError] = useState('');
  const request = useRef<AbortController | null>(null),
    target = useRef<HTMLElement | null>(null);
  useEffect(() => () => request.current?.abort(), []);
  useEffect(() => {
    if (context) {
      target.current?.scrollIntoView({ block: 'center' });
      target.current?.focus({ preventScroll: true });
    }
  }, [context]);
  const start = () => {
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    setLoading(true);
    setError('');
    return controller;
  };
  async function search(cursor?: string) {
    const value = cursor ? searched : query.trim();
    if (!value) return;
    const controller = start();
    setContext(null);
    if (!cursor) {
      setPage(null);
      setSearched(value);
    }
    try {
      const params = new URLSearchParams({ query: value, limit: '20' });
      if (cursor) params.set('cursor', cursor);
      const next = await chatApi<SearchPage>(`/api/chat-search?${params}`, {
        signal: controller.signal,
      });
      if (!controller.signal.aborted)
        setPage((current) => ({
          results: cursor
            ? [...(current?.results ?? []), ...next.results]
            : next.results,
          nextCursor: next.nextCursor,
        }));
    } catch (caught) {
      if (!controller.signal.aborted)
        setError(
          caught instanceof Error
            ? caught.message
            : '본문을 검색하지 못했습니다.',
        );
    } finally {
      if (request.current === controller) setLoading(false);
    }
  }
  async function open(result: SearchResult) {
    const controller = start();
    try {
      const value = await chatApi<MessageContext>(
        `/api/chat-search/conversations/${result.conversationId}/messages/${result.messageId}/context`,
        { signal: controller.signal },
      );
      if (!controller.signal.aborted) setContext(value);
    } catch (caught) {
      if (!controller.signal.aborted)
        setError(
          caught instanceof Error
            ? caught.message
            : '메시지 위치를 열지 못했습니다.',
        );
    } finally {
      if (request.current === controller) setLoading(false);
    }
  }
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void search();
  }
  return (
    <ChatDialog label="대화 본문 검색" onClose={onClose}>
      <section className="chat-search">
        <header>
          <h2>{context ? '검색한 메시지' : '대화 본문 검색'}</h2>
          <button type="button" onClick={onClose} aria-label="본문 검색 닫기">
            닫기
          </button>
        </header>
        {context ? (
          <>
            <p>{context.title} · 읽기 전용 원문 위치</p>
            <div className="chat-search-context">
              {context.messages.map((message) => (
                <article
                  key={message.id}
                  ref={
                    message.id === context.targetMessageId ? target : undefined
                  }
                  tabIndex={
                    message.id === context.targetMessageId ? -1 : undefined
                  }
                  className={
                    message.id === context.targetMessageId
                      ? 'search-target'
                      : ''
                  }
                  aria-label={
                    message.id === context.targetMessageId
                      ? '검색된 메시지'
                      : undefined
                  }
                >
                  <strong>
                    {message.role === 'user' ? '나' : 'AI'}
                    {message.id === context.targetMessageId
                      ? ' · 검색 결과'
                      : ''}
                  </strong>
                  <small>
                    {message.modelIdSnapshot && `${message.modelIdSnapshot} · `}
                    {new Date(message.createdAt).toLocaleString('ko')} ·{' '}
                    {statusLabels[message.status] ?? message.status}
                  </small>
                  <SafeMarkdown text={message.content} />
                  {message.role === 'assistant' && (
                    <ChatCitations value={message.citations} empty />
                  )}
                  {message.truncated && (
                    <small>주변 메시지의 앞부분만 표시합니다.</small>
                  )}
                </article>
              ))}
            </div>
            <footer>
              <button type="button" onClick={() => setContext(null)}>
                검색 결과로 돌아가기
              </button>
              <button
                type="button"
                onClick={() => onOpenConversation(context.conversationId)}
              >
                현재 대화 열기
              </button>
            </footer>
          </>
        ) : (
          <>
            <p>내 대화의 현재 선택된 질문과 답변을 검색합니다.</p>
            <form onSubmit={submit}>
              <input
                aria-label="본문 검색어"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                maxLength={200}
                required
                autoFocus
                placeholder="질문이나 답변에 포함된 내용"
              />
              <button type="submit" disabled={!query.trim()}>
                검색
              </button>
            </form>
            {searched && <small>검색어: {searched}</small>}
            {page && page.results.length === 0 && (
              <p role="status">검색 결과가 없습니다.</p>
            )}
            <ul className="chat-search-results">
              {page?.results.map((result) => (
                <li key={result.messageId}>
                  <button
                    type="button"
                    className="chat-search-result"
                    onClick={() => void open(result)}
                  >
                    <strong>{result.title}</strong>
                    <small>
                      {result.role === 'user' ? '나' : 'AI'} ·{' '}
                      {result.modelIdSnapshot && `${result.modelIdSnapshot} · `}
                      {new Date(result.createdAt).toLocaleString('ko')}
                    </small>
                    <span>{result.snippet}</span>
                    <small>원문 위치 보기</small>
                  </button>
                </li>
              ))}
            </ul>
            {page?.nextCursor && (
              <button
                type="button"
                disabled={loading}
                onClick={() => void search(page.nextCursor!)}
              >
                검색 결과 더 보기
              </button>
            )}
          </>
        )}
        {loading && <p role="status">불러오는 중…</p>}
        {error && <p role="alert">{error}</p>}
      </section>
    </ChatDialog>
  );
}
