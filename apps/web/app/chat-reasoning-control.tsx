'use client';
import { useId, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChatDialog } from './chat-dialog';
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
export function ReasoningControl(props: Props) {
  const [open, setOpen] = useState(false);
  const label = props.value
    ? reasoningValueLabel(
        props.value.value,
        customReasoningField(props.value.mode),
      )
    : '디폴트';
  return (
    <div className="reasoning-control">
      <button
        type="button"
        className="reasoning-trigger"
        disabled={props.disabled}
        aria-label={`추론 설정 · ${props.value ? '커스텀 ' : ''}${label}`}
        title="추론 설정"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen(true)}
      >
        <ChatIcon name="reasoning" />
        <span>{label}</span>
      </button>
      {open &&
        createPortal(
          <ReasoningDialog {...props} onClose={() => setOpen(false)} />,
          document.body,
        )}
    </div>
  );
}
function ReasoningDialog({
  model,
  parameters,
  value,
  scope = 'conversation',
  onApply,
  onClose,
}: Props & { onClose: () => void }) {
  const id = useId();
  const [mode, setMode] = useState<'default' | 'custom'>(
    value ? 'custom' : 'default',
  );
  const modes = customReasoningModes(model),
    defaults = defaultReasoningFields(model);
  const initialField =
    defaults.find((f) => parameters[f.key] !== undefined) ?? defaults[0];
  const [defaultKey, setDefaultKey] = useState(initialField?.key ?? '');
  const [defaultValue, setDefaultValue] = useState<string | number | undefined>(
    () => {
      const v = initialField && parameters[initialField.key];
      return typeof v === 'string' || typeof v === 'number' ? v : undefined;
    },
  );
  const [changedDefault, setChangedDefault] = useState(false);
  const [custom, setCustom] = useState<ChatReasoning>(
    value ?? {
      mode: modes[0]!,
      value:
        modes[0] === 'novelai-toggle'
          ? 1
          : modes[0]?.endsWith('-budget')
            ? 1024
            : 'medium',
    },
  );
  const [saving, setSaving] = useState(false),
    [error, setError] = useState('');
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
      onClose();
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : '추론 설정을 적용하지 못했습니다.',
      );
    } finally {
      setSaving(false);
    }
  };
  return (
    <ChatDialog
      label="추론 설정"
      onClose={() => {
        if (!saving) onClose();
      }}
    >
      <section className="reasoning-panel" aria-labelledby={`${id}-title`}>
        <header>
          <h2 id={`${id}-title`}>추론 설정</h2>
          <button
            type="button"
            className="message-copy-button"
            aria-label="추론 설정 닫기"
            disabled={saving}
            onClick={onClose}
          >
            <ChatIcon name="close" />
          </button>
        </header>
        <fieldset className="reasoning-mode" disabled={saving}>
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
          {mode === 'default'
            ? scope === 'comparison'
              ? '기존 모델 설정을 사용합니다. 여기서 바꾼 값은 이번 비교에만 적용됩니다.'
              : '기존 모델 설정을 사용합니다. 여기서 바꾼 기본값은 대화에 저장됩니다.'
            : scope === 'comparison'
              ? '관리자 허용 없이 직접 시도합니다. 이번 비교에만 적용하며 대화의 기본 설정은 유지됩니다.'
              : '관리자 허용 없이 직접 시도합니다. 이 탭의 대화·모델별로 적용되며 새로고침하면 디폴트로 돌아갑니다.'}
        </p>
        <fieldset disabled={saving} className="reasoning-fields">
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
                <output>{currentLabel}</output>
              </div>
              <input
                id={`${id}-range`}
                className="reasoning-range"
                type="range"
                min={0}
                max={steps.length - 1}
                step={1}
                value={index}
                aria-valuetext={currentLabel}
                onChange={(e) => change(steps[Number(e.target.value)])}
              />
              <div className="reasoning-scale" aria-hidden="true">
                <span>{reasoningValueLabel(steps[0], field)}</span>
                <span>{reasoningValueLabel(steps.at(-1), field)}</span>
              </div>
              {!field.options && field.maximum !== 1 && (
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
              )}
            </>
          ) : (
            <p className="parameter-hint">
              기본 모드에서 제공하는 추론 설정이 없습니다. 커스텀에서 직접
              시도할 수 있습니다.
            </p>
          )}
          {mode === 'custom' && custom.mode === 'openai-effort' && (
            <details>
              <summary>고급 설정</summary>
              <label>
                출력 한도 전송 방식
                <select
                  value={custom.tokenParameter ?? 'auto'}
                  onChange={(e) =>
                    setCustom({
                      ...custom,
                      tokenParameter: e.target.value as NonNullable<
                        ChatReasoning['tokenParameter']
                      >,
                    })
                  }
                >
                  <option value="auto">자동</option>
                  <option value="max_tokens">max_tokens</option>
                  <option value="max_completion_tokens">
                    max_completion_tokens
                  </option>
                </select>
              </label>
            </details>
          )}
        </fieldset>
        {mode === 'custom' && (
          <p className="reasoning-description">
            모델이 지원하지 않는 값은 요청이 실패할 수 있습니다. 추론과 충돌하는
            기존 생성 설정은 이번 요청에서만 제외됩니다.
          </p>
        )}
        {error && (
          <p role="alert" className="form-error">
            {error}
          </p>
        )}
        <div className="dialog-actions">
          <button type="button" onClick={onClose} disabled={saving}>
            취소
          </button>
          <button
            type="button"
            className="reasoning-apply"
            disabled={saving}
            onClick={() => void apply()}
          >
            {saving ? '적용 중…' : '적용'}
          </button>
        </div>
      </section>
    </ChatDialog>
  );
}
