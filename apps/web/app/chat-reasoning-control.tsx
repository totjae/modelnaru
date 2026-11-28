'use client';
import { useId, useState, type ReactNode } from 'react';
import { ComposerPanel, useToolDraft, type ToolMemory } from './composer-tools';
import { ChatIcon } from './chat-icons';
import {
  parameterValuesFromRequest,
  providerParameterRequest,
} from './provider-parameter-fields';
import {
  customReasoningField,
  customReasoningModes,
  defaultReasoningFields,
  modeLabels,
  reasoningSteps,
  reasoningValueLabel,
  withDefaultReasoning,
  type ChatReasoning,
  type ReasoningModel,
} from './chat-reasoning';

type Props = {
  scope?: 'conversation' | 'comparison';
  model: ReasoningModel;
  parameters: Record<string, unknown>;
  value: ChatReasoning | null;
  disabled: boolean;
  onApply: (
    reasoning: ChatReasoning | null,
    defaults?: Record<string, unknown>,
  ) => Promise<void>;
};
export function ReasoningButton({
  value,
  disabled,
  expanded,
  onToggle,
  dirty = false,
  failed = false,
  controls = 'composer-reasoning',
}: {
  value: ChatReasoning | null;
  disabled: boolean;
  expanded: boolean;
  onToggle: () => void;
  dirty?: boolean;
  failed?: boolean;
  controls?: string;
}) {
  const label = value
    ? (value.effortOverride ??
      reasoningValueLabel(value.value, customReasoningField(value.mode)))
    : '디폴트';
  return (
    <button
      type="button"
      className="reasoning-trigger"
      disabled={disabled}
      aria-label={`추론 설정 · ${value ? '커스텀 ' : ''}${label}${dirty ? ' · 미적용' : ''}${failed ? ' · 오류' : ''}`}
      title="추론 설정"
      aria-expanded={expanded}
      aria-controls={controls}
      onClick={onToggle}
    >
      <ChatIcon name="reasoning" />
      <span>
        {label}
        {failed ? ' · 오류' : dirty ? ' · 미적용' : ''}
      </span>
    </button>
  );
}
interface ReasoningDraft {
  mode: 'default' | 'custom';
  defaultKey: string;
  defaultValue: string | number | undefined;
  changedDefault: boolean;
  custom: ChatReasoning;
  error: string;
}
export function ReasoningEditor({
  model,
  parameters,
  value,
  scope = 'conversation',
  onApply,
  onClose,
  memory,
  draftKey,
  revision,
  notify,
  inline = true,
  disabled = false,
  onWorking,
  children,
}: Props & {
  onClose: () => void;
  memory: ToolMemory;
  draftKey: string;
  revision: string;
  notify: () => void;
  inline?: boolean;
  onWorking?: (value: boolean) => void;
  children?: ReactNode;
}) {
  const id = useId();
  const modes = customReasoningModes(model),
    defaults = defaultReasoningFields(model);
  const initial = (): ReasoningDraft => {
    const field =
      defaults.find((f) => parameters[f.key] !== undefined) ?? defaults[0];
    const v = field && parameters[field.key];
    return {
      mode: value ? 'custom' : 'default',
      defaultKey: field?.key ?? '',
      defaultValue:
        typeof v === 'number' || typeof v === 'string' ? v : undefined,
      changedDefault: false,
      custom: value ?? {
        mode: modes[0]!,
        value:
          modes[0] === 'novelai-toggle'
            ? 1
            : modes[0]?.endsWith('-budget')
              ? 1024
              : 'medium',
      },
      error: '',
    };
  };
  const stored = useToolDraft(memory, draftKey, revision, initial, notify);
  const { mode, defaultKey, defaultValue, changedDefault, custom, error } =
    stored.value;
  const setMode = (v: ReasoningDraft['mode']) =>
    stored.update((d) => ({ ...d, mode: v }));
  const setDefaultKey = (v: string) =>
    stored.update((d) => ({ ...d, defaultKey: v }));
  const setDefaultValue = (v: ReasoningDraft['defaultValue']) =>
    stored.update((d) => ({ ...d, defaultValue: v }));
  const setChangedDefault = (v: boolean) =>
    stored.update((d) => ({ ...d, changedDefault: v }));
  const setCustom = (v: ChatReasoning) =>
    stored.update((d) => ({ ...d, custom: v }));
  const setError = (v: string) =>
    stored.update(
      (d) => ({ ...d, error: v }),
      memory.get(draftKey)?.dirty ?? stored.dirty,
    );
  const [saving, setSaving] = useState(false);
  const cancel = () => {
    memory.delete(draftKey);
    notify();
    onClose();
  };
  const field =
    mode === 'custom'
      ? customReasoningField(custom.mode)
      : defaults.find((f) => f.key === defaultKey);
  const selected = mode === 'custom' ? custom.value : defaultValue;
  const steps = field
    ? [...(mode === 'default' ? [undefined] : []), ...reasoningSteps(field)]
    : [];
  const matched = steps.findIndex((v) => v === selected);
  const index =
    matched >= 0
      ? matched
      : typeof selected === 'number'
        ? Math.max(
            0,
            steps.findLastIndex((v) => typeof v === 'number' && v <= selected),
          )
        : 0;
  const currentLabel = reasoningValueLabel(selected, field);
  const directEffort = mode === 'custom' ? custom.effortOverride : undefined;
  const change = (next: string | number | undefined) => {
    setError('');
    if (mode === 'custom' && next !== undefined)
      setCustom({ ...custom, value: next });
    else {
      setDefaultValue(next);
      setChangedDefault(true);
    }
  };
  const apply = async () => {
    if (saving || disabled || (stored.stale && stored.dirty)) return;
    if (
      directEffort !== undefined &&
      !/^[A-Za-z][A-Za-z0-9_-]{0,63}$/.test(directEffort)
    ) {
      setError(
        '직접 추론값은 영문자로 시작하는 영문·숫자·밑줄·하이픈 1~64자로 입력하세요.',
      );
      return;
    }
    if (
      field &&
      selected !== undefined &&
      ((field.options && !field.options.includes(String(selected))) ||
        (!field.options &&
          (typeof selected !== 'number' ||
            !Number.isInteger(selected) ||
            selected < (field.minimum ?? 0) ||
            selected > (field.maximum ?? 131072))))
    ) {
      setError('허용 범위의 추론값을 입력하세요.');
      return;
    }
    if (
      mode === 'custom' &&
      custom.mode === 'anthropic-budget' &&
      Number(custom.value) >= Number(parameters.maxOutputTokens ?? 8192)
    ) {
      setError('추론 토큰은 대화 설정의 최대 출력 토큰보다 작아야 합니다.');
      return;
    }
    setSaving(true);
    onWorking?.(true);
    setError('');
    try {
      await onApply(
        mode === 'custom' ? custom : null,
        mode === 'default' && changedDefault && field
          ? providerParameterRequest(
              parameterValuesFromRequest(
                withDefaultReasoning(parameters, field.key, defaultValue),
              ),
              model.parameterPolicy,
            )
          : undefined,
      );
      memory.delete(draftKey);
      notify();
      onClose();
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : '추론 설정을 적용하지 못했습니다.',
      );
    } finally {
      setSaving(false);
      onWorking?.(false);
    }
  };
  const content = (
    <div className="reasoning-panel">
      {stored.stale && stored.dirty && (
        <p role="alert">
          대화 설정이 변경되었습니다. 입력값을 확인한 뒤 다시 적용하세요.{' '}
          <button
            type="button"
            onClick={stored.rebase}
            disabled={saving || disabled}
          >
            최신 설정 확인
          </button>
        </p>
      )}
      <fieldset className="reasoning-mode" disabled={saving || disabled}>
        <legend className="sr-only">설정 방식</legend>
        {(['default', 'custom'] as const).map((v) => (
          <label key={v}>
            <input
              type="radio"
              name={`${id}-mode`}
              value={v}
              checked={mode === v}
              onChange={() => {
                setMode(v);
                setError('');
              }}
            />
            <span>{v === 'default' ? '디폴트' : '커스텀'}</span>
          </label>
        ))}
      </fieldset>
      <p className="reasoning-description">
        {scope === 'comparison'
          ? '이번 비교에만 적용'
          : mode === 'default'
            ? '현재 대화의 기본값으로 저장'
            : '이 탭에서만 적용 · 새로고침 시 초기화'}
      </p>
      <fieldset
        disabled={saving || disabled}
        className="reasoning-fields"
        aria-describedby={error ? `${id}-error` : undefined}
      >
        {mode === 'custom' && modes.length > 1 && (
          <label>
            조절 방식
            <select
              aria-label="추론 조절 방식"
              value={custom.mode}
              onChange={(e) => {
                const next = e.target.value as ChatReasoning['mode'];
                setCustom({
                  mode: next,
                  value: next.endsWith('-budget') ? 1024 : 'medium',
                });
                setError('');
              }}
            >
              {modes.map((v) => (
                <option value={v} key={v}>
                  {modeLabels[v]}
                </option>
              ))}
            </select>
          </label>
        )}
        {mode === 'default' && defaults.length > 1 && (
          <label>
            조절 방식
            <select
              aria-label="추론 조절 방식"
              value={defaultKey}
              onChange={(e) => {
                setDefaultKey(e.target.value);
                const next = parameters[e.target.value];
                setDefaultValue(
                  typeof next === 'number' || typeof next === 'string'
                    ? next
                    : undefined,
                );
                setChangedDefault(true);
              }}
            >
              {defaults.map((f) => (
                <option value={f.key} key={f.key}>
                  {f.type === 'select' ? '추론 수준' : '추론 토큰'}
                </option>
              ))}
            </select>
          </label>
        )}
        {field ? (
          <>
            <div className="reasoning-value">
              <label htmlFor={`${id}-range`}>추론량</label>
              <output>{directEffort ?? currentLabel}</output>
            </div>
            <input
              id={`${id}-range`}
              className="reasoning-range"
              type="range"
              min={0}
              max={steps.length - 1}
              step={1}
              value={index}
              disabled={directEffort !== undefined}
              aria-valuetext={currentLabel}
              onChange={(e) => change(steps[Number(e.target.value)])}
            />
            <div className="reasoning-scale" aria-hidden="true">
              <span>{reasoningValueLabel(steps[0], field)}</span>
              <span>{reasoningValueLabel(steps.at(-1), field)}</span>
            </div>
            {!field.options && field.maximum !== 1 && (
              <details>
                <summary>추론 토큰 직접 입력</summary>
                <label>
                  추론 토큰 직접 입력
                  <input
                    type="number"
                    min={field.minimum}
                    max={field.maximum}
                    step={1}
                    value={
                      typeof selected === 'number' && Number.isFinite(selected)
                        ? selected
                        : ''
                    }
                    placeholder="자동"
                    onChange={(e) =>
                      change(
                        e.target.value === ''
                          ? mode === 'default'
                            ? undefined
                            : NaN
                          : e.target.valueAsNumber,
                      )
                    }
                  />
                </label>
              </details>
            )}
          </>
        ) : (
          <p className="parameter-hint">
            기본 모드에서 제공하는 추론 설정이 없습니다. 커스텀에서 직접 시도할
            수 있습니다.
          </p>
        )}
        {mode === 'custom' && (
          <details open={directEffort !== undefined || undefined}>
            <summary>고급 설정</summary>
            <p className="reasoning-description">
              지원하지 않는 값은 요청이 실패할 수 있습니다. 충돌하는 생성 설정은
              이번 요청에서만 제외됩니다.
            </p>
            {field?.options && (
              <>
                <label>
                  직접 전송할 추론값
                  <input
                    type="text"
                    value={custom.effortOverride ?? ''}
                    maxLength={64}
                    autoCapitalize="none"
                    autoComplete="off"
                    spellCheck={false}
                    placeholder="예: max, ultra, min"
                    aria-describedby={`${id}-direct-effort`}
                    onChange={(e) => {
                      const next = { ...custom };
                      if (e.target.value) next.effortOverride = e.target.value;
                      else delete next.effortOverride;
                      setCustom(next);
                      setError('');
                    }}
                  />
                </label>
                <p id={`${id}-direct-effort`} className="reasoning-description">
                  입력하면 위 게이지 대신 그대로 전송합니다. 비우면 게이지
                  선택을 사용합니다.
                </p>
              </>
            )}
          </details>
        )}
      </fieldset>
      {children}
      {error && (
        <p id={`${id}-error`} role="alert" className="form-error">
          {error}
        </p>
      )}
      <div className="dialog-actions">
        <button type="button" onClick={cancel} disabled={saving || disabled}>
          취소
        </button>
        <button
          type="button"
          className="reasoning-apply"
          disabled={saving || disabled || (stored.stale && stored.dirty)}
          onClick={() => void apply()}
        >
          {saving ? '적용 중…' : '적용'}
        </button>
      </div>
    </div>
  );
  return inline ? (
    <ComposerPanel
      id="composer-reasoning"
      label="추론 설정"
      onCollapse={onClose}
      disabled={saving}
      kind="reasoning"
    >
      {content}
    </ComposerPanel>
  ) : (
    content
  );
}
