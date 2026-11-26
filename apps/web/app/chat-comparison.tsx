'use client';
import { useState } from 'react';
import { ChatDialog } from './chat-dialog';
import { ReasoningControl } from './chat-reasoning-control';
import type { ChatReasoning, ReasoningModel } from './chat-reasoning';
import { ChatCitations, type CitationData } from './chat-citations';
import { SafeMarkdown } from './safe-markdown';
import { MessageCopyButton } from './message-copy-button';
import {
  ProviderParameterFields,
  parameterValuesFromRequest,
  providerParameterRequest,
  parameterLabels,
  type ParameterPolicy,
  type ParameterValues,
} from './provider-parameter-fields';
export interface ComparisonView {
  id: string;
  conversationId: string;
  userMessageId: string;
  chosenMessageId: string | null;
  cancelRequested: boolean;
  inputTokenLimit: number;
  settingsRevision: string;
  isLatestQuestion: boolean;
  legs: {
    messageId: string;
    branchId: string;
    jobId: string | null;
    modelId: string | null;
    providerModelId: string | null;
    status: string;
    content: string;
    citations: CitationData;
    errorCode: string | null;
    durationMs: number | null;
    inputTokens: number | null;
    outputTokens: number | null;
    parameters: Record<string, unknown>;
  }[];
}
export const comparisonRunning = (value: ComparisonView) =>
  value.legs.some((l) => ['queued', 'pending', 'streaming'].includes(l.status));
interface Model extends ReasoningModel {
  id: string;
  modelId: string;
  displayName: string | null;
  connectionName: string;
  parameterPolicy?: ParameterPolicy;
}
export type ComparisonModels = {
  reasoning?: ChatReasoning;
  providerModelId: string;
  parameters: Record<string, unknown>;
}[];
export function ComparisonDialog({
  models,
  selectedModel,
  parameters,
  reasoningForModel,
  busy,
  error,
  onStart,
  onClose,
}: {
  models: Model[];
  selectedModel: string;
  parameters: Record<string, unknown>;
  reasoningForModel: (modelId: string) => ChatReasoning | null;
  busy: boolean;
  error: string;
  onStart: (models: ComparisonModels) => void;
  onClose: () => void;
}) {
  const first = models.some((m) => m.id === selectedModel)
    ? selectedModel
    : (models[0]?.id ?? '');
  const [ids, setIds] = useState([
    first,
    models.find((m) => m.id !== first)?.id ?? '',
  ]);
  const [reasoning, setReasoning] = useState<Array<ChatReasoning | null>>([
    reasoningForModel(first),
    reasoningForModel(models.find((m) => m.id !== first)?.id ?? ''),
  ]);
  const [values, setValues] = useState<ParameterValues[]>([
    parameterValuesFromRequest(parameters),
    {},
  ]);
  return (
    <ChatDialog label="두 모델 비교" onClose={onClose}>
      <form
        className="comparison-dialog"
        onSubmit={(e) => {
          e.preventDefault();
          onStart(
            ids.map((id, i) => ({
              providerModelId: id,
              ...(reasoning[i] ? { reasoning: reasoning[i] } : {}),
              parameters: providerParameterRequest(
                values[i] ?? {},
                models.find((m) => m.id === id)?.parameterPolicy,
              ),
            })),
          );
        }}
      >
        <h2>두 모델 비교</h2>
        <p>
          같은 질문과 문맥으로 두 모델을 순서대로 호출합니다. 두 답변의 사용량이
          발생하며, 필요한 자동 요약은 별도로 호출됩니다.
        </p>
        <p>
          설정은 이번 비교에 적용됩니다. 모델을 바꾸면 해당 비교 설정이
          자동값으로 초기화됩니다.
        </p>
        {ids.map((id, i) => (
          <fieldset key={i} disabled={busy}>
            <legend>모델 {i === 0 ? 'A' : 'B'}</legend>
            <label>
              모델 선택
              <select
                aria-label={`비교 모델 ${i === 0 ? 'A' : 'B'}`}
                value={id}
                onChange={(e) => {
                  setIds((list) =>
                    list.map((v, n) => (n === i ? e.target.value : v)),
                  );
                  setValues((list) => list.map((v, n) => (n === i ? {} : v)));
                  setReasoning((list) =>
                    list.map((v, n) =>
                      n === i ? reasoningForModel(e.target.value) : v,
                    ),
                  );
                }}
              >
                {models.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.displayName || m.modelId} · {m.connectionName}
                  </option>
                ))}
              </select>
            </label>
            <ReasoningControl
              key={id}
              scope="comparison"
              model={models.find((m) => m.id === id) ?? {}}
              parameters={providerParameterRequest(
                values[i] ?? {},
                models.find((m) => m.id === id)?.parameterPolicy,
              )}
              value={reasoning[i] ?? null}
              disabled={busy}
              onApply={(choice, defaults) => {
                setReasoning((list) =>
                  list.map((v, n) => (n === i ? choice : v)),
                );
                if (defaults)
                  setValues((list) =>
                    list.map((v, n) =>
                      n === i ? parameterValuesFromRequest(defaults) : v,
                    ),
                  );
                return Promise.resolve();
              }}
            />
            <details>
              <summary>이번 답변 설정</summary>
              <ProviderParameterFields
                policy={models.find((m) => m.id === id)?.parameterPolicy}
                values={values[i] ?? {}}
                onChange={(next) =>
                  setValues((list) => list.map((v, n) => (n === i ? next : v)))
                }
              />
            </details>
          </fieldset>
        ))}
        {error && <p role="alert">{error}</p>}
        <div className="dialog-actions">
          <button type="button" onClick={onClose} disabled={busy}>
            취소
          </button>
          <button
            type="submit"
            disabled={busy || !ids[0] || !ids[1] || ids[0] === ids[1]}
          >
            {busy ? '접수 중…' : '비교 시작'}
          </button>
        </div>
      </form>
    </ChatDialog>
  );
}
const statusLabels: Record<string, string> = {
  queued: '대기 중',
  pending: '준비 중',
  streaming: '생성 중',
  completed: '완료',
  failed: '실패',
  cancelled: '중지됨',
};
export function ComparisonResults({
  value,
  onChoose,
  onCancel,
}: {
  value: ComparisonView;
  onChoose: (messageId: string) => Promise<void>;
  onCancel: () => Promise<void>;
}) {
  const [tab, setTab] = useState(0),
    [working, setWorking] = useState(false),
    [error, setError] = useState('');
  const running = comparisonRunning(value);
  const act = async (fn: () => Promise<void>) => {
    setWorking(true);
    setError('');
    try {
      await fn();
    } catch (cause) {
      setError(
        cause instanceof Error ? cause.message : '요청을 처리하지 못했습니다.',
      );
    } finally {
      setWorking(false);
    }
  };
  return (
    <section className="comparison-results" aria-label="두 모델 비교 결과">
      <div className="comparison-heading">
        <strong>두 모델 비교</strong>
        <span>
          모델 2개 순차 호출 · 공통 입력 한도{' '}
          {value.inputTokenLimit.toLocaleString()} 토큰
        </span>
        {running && (
          <button
            type="button"
            disabled={working}
            onClick={() => void act(onCancel)}
          >
            비교 중지
          </button>
        )}
      </div>
      {!running &&
        !value.chosenMessageId &&
        value.legs.some((l) => l.status === 'completed') && (
          <p role="status">
            계속 대화할 답변을 선택하세요. 후속 모델은 전송 창에서 선택할 수
            있습니다.
          </p>
        )}
      {error && <p role="alert">{error}</p>}
      <div
        className="comparison-tabs"
        role="tablist"
        aria-label="비교 답변 선택"
      >
        {value.legs.map((leg, i) => (
          <button
            key={leg.messageId}
            id={`comparison-tab-${leg.messageId}`}
            role="tab"
            type="button"
            aria-selected={tab === i}
            aria-controls={`comparison-panel-${leg.messageId}`}
            tabIndex={tab === i ? 0 : -1}
            onClick={() => setTab(i)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
                e.preventDefault();
                const next = 1 - i;
                setTab(next);
                document
                  .getElementById(
                    `comparison-tab-${value.legs[next]?.messageId}`,
                  )
                  ?.focus();
              }
            }}
          >
            {i === 0 ? 'A' : 'B'} · {leg.modelId}
          </button>
        ))}
      </div>
      <div className="comparison-columns">
        {value.legs.map((leg, i) => (
          <section
            key={leg.messageId}
            id={`comparison-panel-${leg.messageId}`}
            className={`comparison-answer ${tab === i ? 'selected-tab' : ''}`}
            role="tabpanel"
            aria-labelledby={`comparison-tab-${leg.messageId}`}
          >
            <h3>
              {i === 0 ? 'A' : 'B'} · {leg.modelId ?? '기록된 모델'}
            </h3>
            <p className="comparison-state">
              {statusLabels[leg.status] ?? leg.status}
              {value.chosenMessageId === leg.messageId ? ' · 선택한 답변' : ''}
            </p>
            <details className="comparison-settings">
              <summary>사용 설정·토큰</summary>
              <p>
                입력 {leg.inputTokens ?? '미제공'} · 출력{' '}
                {leg.outputTokens ?? '미제공'}
              </p>
              {leg.durationMs !== null && (
                <p>경과 {(leg.durationMs / 1000).toFixed(1)}초 (대기 포함)</p>
              )}
              {Object.entries(leg.parameters).map(([key, val]) => (
                <div key={key}>
                  {parameterLabels[key] ?? key}: {String(val)}
                </div>
              ))}
            </details>
            <SafeMarkdown
              text={
                leg.content ||
                (leg.status === 'queued'
                  ? '첫 번째 답변이 끝나면 시작합니다.'
                  : leg.status === 'pending'
                    ? '답변을 준비하고 있습니다.'
                    : '')
              }
            />
            {leg.errorCode && (
              <p className="comparison-error">
                {leg.errorCode === 'CHAT_COMPARISON_NOT_RUN'
                  ? '앞선 작업이 끝나지 않아 이 모델을 호출하지 않았습니다.'
                  : leg.errorCode === 'CHAT_CANCELLED'
                    ? '생성을 중지했습니다.'
                    : leg.errorCode === 'CHAT_SERVER_RESTARTED'
                      ? '서버 재시작으로 생성이 종료되었습니다.'
                      : '답변 생성에 실패했습니다. 이전 결과는 보존됩니다.'}
              </p>
            )}
            <ChatCitations
              value={leg.citations}
              empty={!['queued', 'pending', 'streaming'].includes(leg.status)}
            />
            <div className="comparison-answer-actions">
              <MessageCopyButton content={leg.content} />
              <button
                type="button"
                disabled={
                  working ||
                  running ||
                  leg.status !== 'completed' ||
                  value.chosenMessageId === leg.messageId
                }
                onClick={() => void act(() => onChoose(leg.messageId))}
              >
                {value.chosenMessageId === leg.messageId
                  ? '선택됨'
                  : '이 답변으로 계속'}
              </button>
            </div>
          </section>
        ))}
      </div>
    </section>
  );
}
