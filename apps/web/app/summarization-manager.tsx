'use client';
import { markAdminFormSaved } from './admin-form-state';

import { useEffect, useState, type FormEvent } from 'react';

import { csrfToken } from './client-auth';
import {
  ProviderParameterFields,
  providerParameterRequest,
  type ParameterPolicy,
  type ParameterValues,
} from './provider-parameter-fields';

interface SummaryModel {
  connectionName: string;
  displayName: string | null;
  id: string;
  modelId: string;
  templateId: string;
  parameterPolicy?: ParameterPolicy;
}

interface SummarySettings {
  maxOutputTokens: number;
  prompt: string;
  promptVersion: number;
  providerModelId: string | null;
  providerParameters: Record<string, number | string | string[]>;
  temperature: number | null;
  topP: number | null;
  updatedAt: string;
}

interface SummaryState {
  models: SummaryModel[];
  settings: SummarySettings;
}

function settingValues(settings: SummarySettings): ParameterValues {
  const values: ParameterValues = {
    maxOutputTokens: String(settings.maxOutputTokens),
    ...Object.fromEntries(
      Object.entries(settings.providerParameters).map(([key, value]) => [
        key,
        Array.isArray(value) ? value.join('\n') : String(value),
      ]),
    ),
  };
  if (settings.temperature !== null) {
    values.temperature = String(settings.temperature);
  }
  if (settings.topP !== null) values.topP = String(settings.topP);
  return values;
}

export function SummarizationManager() {
  const [state, setState] = useState<SummaryState | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [selectedModel, setSelectedModel] = useState('');
  const [parameterValues, setParameterValues] = useState<ParameterValues>({});

  async function load() {
    setBusy(true);
    setError('');
    try {
      const response = await fetch('/api/admin/summarization', {
        cache: 'no-store',
        credentials: 'same-origin',
      });
      if (!response.ok) throw new Error('load failed');
      const loaded = (await response.json()) as SummaryState;
      setState(loaded);
      setSelectedModel(loaded.settings.providerModelId ?? '');
      setParameterValues(settingValues(loaded.settings));
    } catch {
      setError('요약 설정을 불러오지 못했습니다.');
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const savedForm = event.currentTarget;
    const data = new FormData(event.currentTarget);
    const selectedPolicy = state?.models.find(
      (model) => model.id === selectedModel,
    )?.parameterPolicy;
    const requestParameters = providerParameterRequest(
      parameterValues,
      selectedPolicy,
    );
    const maxOutputTokens = Number(requestParameters.maxOutputTokens);
    const temperature =
      typeof requestParameters.temperature === 'number'
        ? requestParameters.temperature
        : null;
    const topP =
      typeof requestParameters.topP === 'number'
        ? requestParameters.topP
        : null;
    delete requestParameters.maxOutputTokens;
    delete requestParameters.temperature;
    delete requestParameters.topP;
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const response = await fetch('/api/admin/summarization', {
        body: JSON.stringify({
          maxOutputTokens,
          prompt: data.get('prompt'),
          providerModelId: selectedModel || null,
          providerParameters: requestParameters,
          temperature,
          topP,
        }),
        credentials: 'same-origin',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-Token': csrfToken(),
        },
        method: 'PUT',
      });
      if (!response.ok) throw new Error('save failed');
      const result = (await response.json()) as { settings: SummarySettings };
      setState((current) =>
        current ? { ...current, settings: result.settings } : current,
      );
      setParameterValues(settingValues(result.settings));
      markAdminFormSaved(savedForm);
      setNotice('자동 요약 설정을 저장했습니다.');
    } catch {
      setError(
        '요약 설정을 저장하지 못했습니다. 선택한 모델 상태를 확인하세요.',
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <section
      className="summarization-management"
      aria-busy={busy}
      aria-labelledby="summary-heading"
    >
      <div className="section-heading">
        <div>
          <p className="card-label">CONTEXT SUMMARY</p>
          <h2 id="summary-heading">컨텍스트 자동 요약</h2>
        </div>
        <button
          className="quiet-button"
          type="button"
          onClick={load}
          disabled={busy}
        >
          새로고침
        </button>
      </div>
      {(error || notice) && (
        <div
          className={error ? 'banner error-banner' : 'banner success-banner'}
          role={error ? 'alert' : 'status'}
          aria-live={error ? 'assertive' : 'polite'}
        >
          {error || notice}
        </div>
      )}
      {!state ? (
        <p className="empty-state">요약 설정을 불러오는 중입니다.</p>
      ) : (
        <div className="summary-panel">
          <p>
            대화가 사용자의 컨텍스트 한도를 넘을 때만 선택한 모델로 이전 내용을
            요약합니다. 원본 메시지는 그대로 보존됩니다.
          </p>
          <form
            key={`${state.settings.promptVersion}:${state.settings.providerModelId}`}
            onSubmit={save}
          >
            <label htmlFor="summary-model">요약 모델</label>
            <select
              id="summary-model"
              name="providerModelId"
              value={selectedModel}
              onChange={(event) => {
                setSelectedModel(event.target.value);
                setParameterValues({
                  maxOutputTokens: String(state.settings.maxOutputTokens),
                });
              }}
            >
              <option value="">사용 안 함</option>
              {state.models.map((model) => (
                <option key={model.id} value={model.id}>
                  {model.displayName || model.modelId} · {model.connectionName}
                </option>
              ))}
            </select>
            <div className="summary-parameter-grid">
              <ProviderParameterFields
                policy={
                  state.models.find((model) => model.id === selectedModel)
                    ?.parameterPolicy
                }
                values={parameterValues}
                onChange={setParameterValues}
                requiredKeys={['maxOutputTokens']}
                minimumOverrides={{ maxOutputTokens: 128 }}
              />
            </div>
            <label htmlFor="summary-prompt">요약 시스템 프롬프트</label>
            <textarea
              id="summary-prompt"
              name="prompt"
              minLength={20}
              maxLength={20000}
              rows={7}
              defaultValue={state.settings.prompt}
              required
            />
            <small>
              설정 버전 {state.settings.promptVersion} · 모델 또는 프롬프트를
              바꾸면 이후 요약부터 새 버전을 사용합니다.
            </small>
            <button type="submit" disabled={busy}>
              {busy ? '저장 중' : '요약 설정 저장'}
            </button>
          </form>
        </div>
      )}
    </section>
  );
}
