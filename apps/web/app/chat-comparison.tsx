'use client';
import { useState } from 'react';
import { ReasoningButton, ReasoningEditor } from './chat-reasoning-control';
import { ComposerPanel, useToolDraft, type ToolMemory } from './composer-tools';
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
export interface ComparisonDraft {
  models: ComparisonModels;
  revision: string;
}
export function ComparisonComposer({
  models,
  draft,
  busy,
  activeSlot,
  memory,
  conversationId,
  onChange,
  onToggle,
  onLeave,
  error,
}: {
  models: Model[];
  draft: ComparisonDraft;
  busy: boolean;
  activeSlot: number | null;
  memory: ToolMemory;
  conversationId: string;
  onChange: (slot: number, modelId: string) => void;
  onToggle: (slot: number) => void;
  onLeave: () => void;
  error: string;
}) {
  return (
    <section className="comparison-composer" aria-label="비교 작성 모드">
      <header>
        <strong>두 모델 비교</strong>
        <button type="button" disabled={busy} onClick={onLeave}>
          일반 작성으로
        </button>
      </header>
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      <div className="comparison-slots">
        {draft.models.map((slot, i) => (
          <div key={i} className="comparison-slot">
            <label>
              <span>모델 {i === 0 ? 'A' : 'B'}</span>
              <select
                aria-label={`비교 모델 ${i === 0 ? 'A' : 'B'}`}
                value={slot.providerModelId}
                disabled={busy}
                onChange={(e) => onChange(i, e.target.value)}
              >
                {!models.some((m) => m.id === slot.providerModelId) && (
                  <option value={slot.providerModelId}>
                    사용할 수 없는 모델
                  </option>
                )}
                {models.map((m) => (
                  <option
                    key={m.id}
                    value={m.id}
                    disabled={draft.models.some(
                      (s, n) => n !== i && s.providerModelId === m.id,
                    )}
                  >
                    {m.displayName || m.modelId} · {m.connectionName}
                  </option>
                ))}
              </select>
            </label>
            <ReasoningButton
              value={slot.reasoning ?? null}
              disabled={busy}
              expanded={activeSlot === i}
              controls="composer-comparison-settings"
              dirty={[...memory].some(
                ([k, v]) =>
                  k.startsWith(`${conversationId}:comparison:${i}:`) && v.dirty,
              )}
              onToggle={() => onToggle(i)}
            />
          </div>
        ))}
      </div>
      <p>
        두 모델을 순서대로 호출하며 각 답변의 사용량이 발생합니다. 자동 요약은
        별도 호출입니다.
      </p>
      <p>
        모델을 바꾸면 해당 모델의 이번 답변 설정이 초기화됩니다. 템플릿과 대화
        설정은 일반 작성에서 변경하세요.
      </p>
    </section>
  );
}
export function ComparisonSettings({
  model,
  slot,
  slotIndex,
  memory,
  conversationId,
  revision,
  notify,
  busy,
  onApply,
  onCollapse,
}: {
  model: Model;
  slot: ComparisonModels[number];
  slotIndex: number;
  memory: ToolMemory;
  conversationId: string;
  revision: string;
  notify: () => void;
  busy: boolean;
  onApply: (value: ComparisonModels[number]) => void;
  onCollapse: () => void;
}) {
  const key = `${conversationId}:comparison:${slotIndex}:${model.id}`;
  const stored = useToolDraft<ParameterValues>(
    memory,
    `${key}:parameters`,
    revision,
    () => parameterValuesFromRequest(slot.parameters),
    notify,
  );
  return (
    <ComposerPanel
      id="composer-comparison-settings"
      label={`모델 ${slotIndex === 0 ? 'A' : 'B'} 설정`}
      onCollapse={onCollapse}
      disabled={busy}
      kind="comparison"
    >
      {stored.stale && stored.dirty && (
        <p role="alert">
          대화 설정이 변경됐습니다.{' '}
          <button type="button" onClick={stored.rebase}>
            최신 설정 확인
          </button>
        </p>
      )}
      <ReasoningEditor
        scope="comparison"
        model={model}
        parameters={providerParameterRequest(
          stored.value,
          model.parameterPolicy,
        )}
        value={slot.reasoning ?? null}
        disabled={busy || (stored.stale && stored.dirty)}
        memory={memory}
        draftKey={`${key}:reasoning`}
        revision={revision}
        notify={notify}
        inline={false}
        onApply={(reasoning, defaults) => {
          onApply({
            providerModelId: model.id,
            parameters:
              defaults ??
              providerParameterRequest(stored.value, model.parameterPolicy),
            ...(reasoning ? { reasoning } : {}),
          });
          return Promise.resolve();
        }}
        onClose={() => {
          memory.delete(`${key}:parameters`);
          notify();
          onCollapse();
        }}
      >
        <details>
          <summary>이번 답변 설정</summary>
          <fieldset disabled={busy}>
            <ProviderParameterFields
              policy={model.parameterPolicy}
              values={stored.value}
              onChange={(v) => stored.update(v)}
            />
          </fieldset>
        </details>
      </ReasoningEditor>
    </ComposerPanel>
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
