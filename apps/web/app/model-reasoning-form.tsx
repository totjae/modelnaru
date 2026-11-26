'use client';

import { useState, type FormEvent } from 'react';

export type ModelReasoningConfig =
  | { mode: 'unsupported' }
  | {
      mode: 'openai-effort';
      options: string[];
      allowSampling: boolean;
      tokenParameter: 'auto' | 'max_tokens' | 'max_completion_tokens';
    }
  | { mode: 'gemini-level' | 'anthropic-adaptive'; options: string[] }
  | {
      mode: 'gemini-budget' | 'anthropic-budget';
      minimum: number;
      maximum: number;
    };

const labels = {
  auto: '자동 (기존 모델 판별)',
  unsupported: '추론 설정 사용 안 함',
  'openai-effort': 'OpenAI 호환 추론 수준',
  'gemini-level': 'Gemini 추론 수준',
  'gemini-budget': 'Gemini 추론 토큰',
  'anthropic-budget': 'Claude 수동 추론 토큰',
  'anthropic-adaptive': 'Claude 적응형 추론 수준',
};
const options = {
  'openai-effort': ['none', 'minimal', 'low', 'medium', 'high', 'xhigh', 'max'],
  'gemini-level': ['minimal', 'low', 'medium', 'high'],
  'anthropic-adaptive': ['low', 'medium', 'high', 'xhigh', 'max'],
};

export function ModelReasoningForm({
  value,
  protocol,
  busy,
  onSave,
}: {
  value: ModelReasoningConfig | null;
  protocol: 'openai' | 'gemini' | 'anthropic';
  busy: boolean;
  onSave: (value: ModelReasoningConfig | null) => Promise<void>;
}) {
  const [mode, setMode] = useState<keyof typeof labels>(value?.mode ?? 'auto');
  const [message, setMessage] = useState('');
  const choices =
    mode === 'openai-effort' ||
    mode === 'gemini-level' ||
    mode === 'anthropic-adaptive'
      ? options[mode]
      : [];
  const selected =
    value && 'options' in value ? value.options : ['low', 'medium', 'high'];
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage('');
    const data = new FormData(event.currentTarget);
    if (mode === 'auto') {
      void onSave(null);
      return;
    }
    if (mode === 'unsupported') {
      void onSave({ mode });
      return;
    }
    if (mode === 'gemini-budget' || mode === 'anthropic-budget') {
      const minimum = Number(data.get('minimum')),
        maximum = Number(data.get('maximum'));
      if (maximum < minimum) {
        setMessage('최대값은 최소값 이상이어야 합니다.');
        return;
      }
      void onSave({ mode, minimum, maximum });
      return;
    }
    const selectedOptions = data
      .getAll('effort')
      .filter((v): v is string => typeof v === 'string');
    if (!selectedOptions.length) {
      setMessage('허용할 추론 수준을 하나 이상 선택하세요.');
      return;
    }
    if (mode === 'openai-effort') {
      const tokenParameter = data.get('tokenParameter') as
        'auto' | 'max_tokens' | 'max_completion_tokens';
      void onSave({
        mode,
        options: selectedOptions,
        allowSampling: data.has('allowSampling'),
        tokenParameter,
      });
    } else void onSave({ mode, options: selectedOptions });
  }
  return (
    <details className="model-reasoning-settings">
      <summary>추론 설정 · {labels[value?.mode ?? 'auto']}</summary>
      <form className="n11-form" onSubmit={submit}>
        <fieldset disabled={busy}>
          <label>
            추론 지원 방식
            <select
              aria-label="추론 지원 방식"
              value={mode}
              onChange={(event) => {
                setMode(event.target.value as keyof typeof labels);
                setMessage('');
              }}
            >
              {Object.entries(labels)
                .filter(
                  ([key]) =>
                    ['auto', 'unsupported'].includes(key) ||
                    key.startsWith(protocol + '-'),
                )
                .map(([key, label]) => (
                  <option key={key} value={key}>
                    {label}
                  </option>
                ))}
            </select>
          </label>
          <div key={mode}>
            {!!choices.length && (
              <fieldset>
                <legend>사용자에게 허용할 추론 수준</legend>
                {choices.map((option) => (
                  <label key={option} className="provider-model-capability">
                    <input
                      type="checkbox"
                      name="effort"
                      value={option}
                      defaultChecked={selected.includes(option)}
                    />
                    {option}
                  </label>
                ))}
              </fieldset>
            )}
            {(mode === 'gemini-budget' || mode === 'anthropic-budget') && (
              <>
                <label>
                  최소 추론 토큰
                  <input
                    name="minimum"
                    type="number"
                    min={mode === 'anthropic-budget' ? 1024 : 0}
                    max={131072}
                    required
                    defaultValue={
                      value && 'minimum' in value ? value.minimum : 1024
                    }
                  />
                </label>
                <label>
                  최대 추론 토큰
                  <input
                    name="maximum"
                    type="number"
                    min={mode === 'anthropic-budget' ? 1024 : 0}
                    max={131072}
                    required
                    defaultValue={
                      value && 'maximum' in value ? value.maximum : 32768
                    }
                  />
                </label>
              </>
            )}
            {mode === 'openai-effort' && (
              <>
                <label className="provider-model-capability">
                  <input
                    name="allowSampling"
                    type="checkbox"
                    defaultChecked={
                      value?.mode === 'openai-effort' && value.allowSampling
                    }
                  />
                  Temperature·Top P 함께 설정 가능
                </label>
                <label>
                  출력 한도 전송 방식
                  <select
                    name="tokenParameter"
                    aria-label="출력 한도 전송 방식"
                    defaultValue={
                      value?.mode === 'openai-effort'
                        ? value.tokenParameter
                        : 'auto'
                    }
                  >
                    <option value="auto">자동</option>
                    <option value="max_tokens">max_tokens</option>
                    <option value="max_completion_tokens">
                      max_completion_tokens
                    </option>
                  </select>
                </label>
              </>
            )}
          </div>
          <small>
            이 모델이 지원하는 값만 선택하세요. 대화 설정에서 추론량을 고를 수
            있습니다. 자동으로 복원하면 기존 모델 판별을 사용합니다.
          </small>
          <button type="submit">추론 설정 저장</button>
          {message && <p role="alert">{message}</p>}
        </fieldset>
      </form>
    </details>
  );
}
