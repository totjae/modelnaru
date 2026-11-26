'use client';

import { useEffect, useMemo, useState, type FormEvent } from 'react';

import { CustomProviderForm } from './custom-provider-form';
import { CustomModelForm } from './custom-model-form';
import {
  ModelReasoningForm,
  type ModelReasoningConfig,
} from './model-reasoning-form';
import { ProviderDiagnostics } from './provider-diagnostics';
import { csrfToken } from './client-auth';

interface ProviderTemplate {
  authType?:
    'bearer' | 'bearer-optional' | 'google-api-key' | 'none' | 'x-api-key';
  canRegister: boolean;
  category: 'advanced' | 'featured' | 'template';
  configurationFields?: Array<{
    key: string;
    label: string;
    maximumLength: number;
    minimumLength: number;
    placeholder?: string;
  }>;
  id: string;
  name: string;
  supportLevel: 'coming_soon' | 'compatible' | 'experimental' | 'verified';
}

export interface ProviderModel {
  reasoningConfig?: ModelReasoningConfig | null;
  imageTokenEstimate: number | null;
  contextWindow: number | null;
  displayName: string | null;
  id: string;
  isAvailable: boolean;
  isEnabled: boolean;
  maxOutputTokens: number | null;
  modelId: string;
  supportsImageInput: boolean;
  supportsWebSearch: boolean;
}

export interface ProviderConnection {
  kind?: 'builtin' | 'custom';
  authMode?: 'bearer' | 'none';
  destinationKind?: 'public' | 'local';
  diagnostics?: Partial<
    Record<
      'network' | 'models' | 'chat',
      {
        status: string | null;
        checkedAt: string | null;
        errorCode: string | null;
      }
    >
  >;
  credentialHint: string | null;
  id: string;
  isEnabled: boolean;
  lastModelSyncAt: string | null;
  models: ProviderModel[];
  name: string;
  status: 'error' | 'ready';
  templateId: string;
}

function providerError(status: number, code?: string): string {
  if (code === 'PROVIDER_AUTH_FAILED') return 'API 키 인증에 실패했습니다.';
  if (code === 'PROVIDER_RATE_LIMITED')
    return 'Provider 요청 한도를 초과했습니다. 잠시 후 다시 시도하세요.';
  if (code === 'PROVIDER_NETWORK_ERROR')
    return 'Provider 서버에 연결할 수 없습니다.';
  if (code === 'PROVIDER_RESPONSE_INVALID')
    return 'Provider 모델 목록 응답을 해석할 수 없습니다.';
  if (code === 'PROVIDER_TEMPLATE_UNAVAILABLE')
    return '아직 등록을 지원하지 않는 Provider입니다.';

  if (code === 'PROVIDER_IN_USE' || code === 'PROVIDER_CONNECTION_BUSY')
    return '활성 작업이 끝난 뒤 연결을 변경하세요.';
  if (code === 'PROVIDER_MODEL_READ_ONLY')
    return '내장 Provider의 모델 정보는 수정하거나 삭제할 수 없습니다.';
  if (status === 401) return '세션이 만료되었습니다. 다시 로그인하세요.';
  if (status === 409)
    return '같은 이름·모델 ID가 있거나 연결이 변경됐습니다. 새로고침 후 다시 저장하세요.';
  if (status === 403) return '관리자 보안 검증에 실패했습니다.';
  return 'Provider 요청을 처리하지 못했습니다.';
}

async function responseError(response: Response): Promise<string> {
  let code: string | undefined;
  try {
    const body = (await response.json()) as { error?: { code?: string } };
    code = body.error?.code;
  } catch {
    // A generic message is used when the server did not return JSON.
  }
  return providerError(response.status, code);
}

async function mutation(
  path: string,
  method: 'DELETE' | 'PATCH' | 'POST',
  body?: Record<string, unknown>,
): Promise<Response> {
  return fetch(path, {
    method,
    credentials: 'same-origin',
    headers: {
      'Content-Type': 'application/json',
      'X-CSRF-Token': csrfToken(),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
}

function supportLabel(template: ProviderTemplate): string {
  if (template.canRegister) return '등록 가능';
  if (template.supportLevel === 'experimental') return '시험 예정';
  return '준비 중';
}

function supportsNativeWebSearch(templateId: string): boolean {
  return ['anthropic', 'google', 'llm-gateway'].includes(templateId);
}

const modelNames = new Intl.Collator('ko', {
  numeric: true,
  sensitivity: 'base',
});

export function ProviderManager() {
  const [templates, setTemplates] = useState<ProviderTemplate[]>([]);
  const [connections, setConnections] = useState<ProviderConnection[]>([]);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [selectedTemplateId, setSelectedTemplateId] = useState('');
  const [editing, setEditing] = useState<string | null>(null);
  const [editingModel, setEditingModel] = useState<string | null>(null);
  const [modelQueries, setModelQueries] = useState<Record<string, string>>({});
  function filteredModels(connection: ProviderConnection) {
    const query = (modelQueries[connection.id] ?? '').trim().toLowerCase();
    return connection.models.filter(
      (m) =>
        m.modelId.toLowerCase().includes(query) ||
        (m.displayName ?? '').toLowerCase().includes(query),
    );
  }

  async function deleteModel(connectionId: string, model: ProviderModel) {
    if (
      !window.confirm(
        `${model.displayName || model.modelId} 모델을 삭제할까요?\n기존 대화·사용량 기록은 유지됩니다. 이 모델의 요약·제목 및 템플릿 모델 선택은 해제됩니다. 기존 대화에서는 다른 모델을 선택해야 합니다. 모델 목록을 다시 조회해도 자동 복구되지 않습니다.`,
      )
    )
      return;
    setBusy(model.id);
    setError('');
    setNotice('');
    try {
      const response = await mutation(
        `/api/admin/provider-models/${model.id}`,
        'DELETE',
      );
      if (!response.ok) {
        setError(await responseError(response));
        return;
      }
      setConnections((current) =>
        current.map((c) =>
          c.id === connectionId
            ? { ...c, models: c.models.filter((m) => m.id !== model.id) }
            : c,
        ),
      );
      setNotice('모델을 삭제했습니다.');
    } catch {
      setError('모델을 삭제하지 못했습니다.');
    } finally {
      setBusy(null);
    }
  }

  function savedConnection(value: ProviderConnection) {
    setConnections((current) =>
      current.map((c) => (c.id === value.id ? value : c)),
    );
    setEditing(null);
    setNotice(`${value.name} 연결을 저장했습니다.`);
  }

  async function editBuiltin(
    event: FormEvent<HTMLFormElement>,
    connection: ProviderConnection,
  ) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const text = (name: string) => {
      const value = data.get(name);
      return typeof value === 'string' ? value.trim() : '';
    };
    const key = text('apiKey');
    setBusy(connection.id);
    setError('');
    try {
      const response = await mutation(
        `/api/admin/provider-connections/${connection.id}`,
        'PATCH',
        {
          name: text('name'),
          ...(key ? { apiKey: key } : {}),
        },
      );
      if (!response.ok) throw new Error(await responseError(response));
      savedConnection((await response.json()) as ProviderConnection);
    } catch (failure) {
      setError(
        failure instanceof Error ? failure.message : '저장하지 못했습니다.',
      );
    } finally {
      const input = form.elements.namedItem('apiKey');
      if (input instanceof HTMLInputElement) input.value = '';
      setBusy(null);
    }
  }

  async function deleteConnection(connection: ProviderConnection) {
    setBusy(connection.id);
    setError('');
    setNotice('');
    try {
      const response = await fetch(
        `/api/admin/provider-connections/${connection.id}/deletion-impact`,
        { credentials: 'same-origin', cache: 'no-store' },
      );
      if (!response.ok) throw new Error(await responseError(response));
      const impact = (await response.json()) as {
        name: string;
        modelCount: number;
        conversationCount: number;
        templateCount: number;
        usedForSummary: boolean;
        usedForTitle: boolean;
      };
      if (
        !window.confirm(
          `${impact.name} 연결을 삭제할까요?\n모델 ${impact.modelCount}개가 목록에서 제거되고 API 키가 폐기됩니다.\n선택한 대화 ${impact.conversationCount}개 · 추천 템플릿 ${impact.templateCount}개\n자동 요약 ${impact.usedForSummary ? '지정 해제' : '미사용'} · 자동 제목 ${impact.usedForTitle ? '지정 해제' : '미사용'}\n기존 대화와 사용량 기록은 보존됩니다. 대화 모델은 다시 선택해야 합니다.`,
        )
      )
        return;
      const deleted = await mutation(
        `/api/admin/provider-connections/${connection.id}`,
        'DELETE',
      );
      if (!deleted.ok) throw new Error(await responseError(deleted));
      setConnections((current) =>
        current.filter((c) => c.id !== connection.id),
      );
      setEditing(null);
      setNotice(
        `${connection.name} 연결을 삭제했습니다. 기존 대화 기록은 유지됩니다.`,
      );
    } catch (failure) {
      setError(
        failure instanceof Error ? failure.message : '삭제하지 못했습니다.',
      );
    } finally {
      setBusy(null);
    }
  }

  const registrable = useMemo(
    () => templates.filter((template) => template.canRegister),
    [templates],
  );
  const selectedTemplate = useMemo(
    () => registrable.find((template) => template.id === selectedTemplateId),
    [registrable, selectedTemplateId],
  );

  async function load() {
    setBusy('load');
    setError('');
    try {
      const [templateResponse, connectionResponse] = await Promise.all([
        fetch('/api/admin/provider-templates', {
          credentials: 'same-origin',
        }),
        fetch('/api/admin/provider-connections', {
          credentials: 'same-origin',
        }),
      ]);
      if (!templateResponse.ok || !connectionResponse.ok) {
        throw new Error('provider list failed');
      }
      const templateBody = (await templateResponse.json()) as {
        templates: ProviderTemplate[];
      };
      const connectionBody = (await connectionResponse.json()) as {
        connections: ProviderConnection[];
      };
      setTemplates(templateBody.templates);
      setConnections(connectionBody.connections);
    } catch {
      setError('Provider 정보를 불러오지 못했습니다.');
    } finally {
      setBusy(null);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  async function createConnection(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setBusy('create');
    setError('');
    setNotice('');
    try {
      const response = await mutation(
        '/api/admin/provider-connections',
        'POST',
        {
          apiKey: data.get('apiKey'),
          configuration: Object.fromEntries(
            (selectedTemplate?.configurationFields ?? []).map((field) => [
              field.key,
              data.get(`configuration.${field.key}`),
            ]),
          ),
          name: data.get('name'),
          templateId: data.get('templateId'),
        },
      );
      if (!response.ok) {
        setError(await responseError(response));
        return;
      }
      const connection = (await response.json()) as ProviderConnection;
      setConnections((current) => [...current, connection]);
      setExpanded(connection.id);
      form.reset();
      setSelectedTemplateId('');
      setNotice(
        `${connection.name} 연결과 모델 ${connection.models.length}개를 등록했습니다. 사용할 모델을 활성화하세요.`,
      );
    } catch {
      setError('Provider 등록 요청에 실패했습니다.');
    } finally {
      const keyInput = form.elements.namedItem('apiKey');
      if (keyInput instanceof HTMLInputElement) keyInput.value = '';
      setBusy(null);
    }
  }

  async function syncModels(connection: ProviderConnection) {
    setBusy(connection.id);
    setError('');
    setNotice('');
    try {
      const response = await mutation(
        `/api/admin/provider-connections/${connection.id}/models/sync`,
        'POST',
      );
      if (!response.ok) {
        setError(await responseError(response));
        return;
      }
      const updated = (await response.json()) as ProviderConnection;
      setConnections((current) =>
        current.map((item) => (item.id === updated.id ? updated : item)),
      );
      setNotice(`${updated.name}의 모델 목록을 동기화했습니다.`);
    } catch {
      setError('모델 동기화 요청에 실패했습니다.');
    } finally {
      setBusy(null);
    }
  }

  async function toggleConnection(connection: ProviderConnection) {
    setBusy(connection.id);
    setError('');
    setNotice('');
    try {
      const response = await mutation(
        `/api/admin/provider-connections/${connection.id}`,
        'PATCH',
        { isEnabled: !connection.isEnabled },
      );
      if (!response.ok) {
        setError(await responseError(response));
        return;
      }
      const updated = (await response.json()) as ProviderConnection;
      setConnections((current) =>
        current.map((item) =>
          item.id === updated.id ? { ...item, ...updated } : item,
        ),
      );
      setNotice(
        `${updated.name} 연결을 ${updated.isEnabled ? '활성화' : '비활성화'}했습니다.`,
      );
    } catch {
      setError('Provider 상태를 변경하지 못했습니다.');
    } finally {
      setBusy(null);
    }
  }

  async function updateModel(
    connectionId: string,
    model: ProviderModel,
    patch: {
      isEnabled?: boolean;
      supportsImageInput?: boolean;
      supportsWebSearch?: boolean;
      modelId?: string;
      displayName?: string | null;
      contextWindow?: number | null;
      maxOutputTokens?: number | null;
      reasoningConfig?: ModelReasoningConfig | null;
    },
  ) {
    setBusy(model.id);
    setError('');
    setNotice('');
    try {
      const response = await mutation(
        `/api/admin/provider-models/${model.id}`,
        'PATCH',
        patch,
      );
      if (!response.ok) {
        setError(await responseError(response));
        return;
      }
      const updated = (await response.json()) as ProviderModel;
      if ('modelId' in patch) setEditingModel(null);

      setConnections((current) =>
        current.map((connection) =>
          connection.id === connectionId
            ? {
                ...connection,
                models: connection.models.map((item) =>
                  item.id === updated.id ? updated : item,
                ),
              }
            : connection,
        ),
      );
    } catch {
      setError('모델 설정을 변경하지 못했습니다.');
    } finally {
      setBusy(null);
    }
  }

  return (
    <section
      className="provider-management"
      aria-labelledby="providers-heading"
    >
      <div className="section-heading">
        <div>
          <p className="card-label">AI CONNECTIONS</p>
          <h2 id="providers-heading">Provider 관리</h2>
        </div>
        <button
          className="quiet-button"
          type="button"
          onClick={load}
          disabled={!!busy}
        >
          새로고침
        </button>
      </div>

      <form className="provider-create-form" onSubmit={createConnection}>
        <div>
          <label htmlFor="provider-template">서비스 제공자</label>
          <select
            id="provider-template"
            name="templateId"
            value={selectedTemplateId}
            onChange={(event) => setSelectedTemplateId(event.target.value)}
            required
          >
            <option value="">선택하세요</option>
            {registrable.map((template) => (
              <option key={template.id} value={template.id}>
                {template.name}
              </option>
            ))}
          </select>
        </div>
        {(selectedTemplate?.configurationFields ?? []).map((field) => (
          <div key={field.key}>
            <label htmlFor={`provider-configuration-${field.key}`}>
              {field.label}
            </label>
            <input
              id={`provider-configuration-${field.key}`}
              name={`configuration.${field.key}`}
              minLength={field.minimumLength}
              maxLength={field.maximumLength}
              placeholder={field.placeholder}
              required
            />
          </div>
        ))}
        <div>
          <label htmlFor="provider-name">연결 이름</label>
          <input id="provider-name" name="name" maxLength={100} required />
        </div>
        <div>
          <label htmlFor="provider-key">API 키</label>
          <input
            id="provider-key"
            name="apiKey"
            type="password"
            minLength={8}
            maxLength={4096}
            autoComplete="new-password"
            required={
              selectedTemplate?.authType !== 'bearer-optional' &&
              selectedTemplate?.authType !== 'none'
            }
          />
          {(selectedTemplate?.authType === 'bearer-optional' ||
            selectedTemplate?.authType === 'none') && (
            <small>이 Provider는 API 키 없이도 등록할 수 있습니다.</small>
          )}
        </div>
        <button type="submit" disabled={busy === 'create'}>
          {busy === 'create' ? '연결 확인 중…' : '연결 시험 및 등록'}
        </button>
        <p>
          API 키는 서버에서 암호화되며 등록 전에 인증 API 또는 인증된 모델 목록
          조회로 유효성을 확인합니다.
        </p>
      </form>

      {(error || notice) && (
        <div
          className={error ? 'banner error-banner' : 'banner success-banner'}
          role="status"
        >
          {error || notice}
        </div>
      )}

      <CustomProviderForm
        onSaved={(value) => {
          setConnections((current) => [...current, value]);
          setExpanded(value.id);
        }}
      />
      <details className="provider-catalog">
        <summary>지원 카탈로그 {templates.length}개 보기</summary>
        <div className="provider-catalog-grid">
          {templates.map((template) => (
            <div className="provider-catalog-item" key={template.id}>
              <span>{template.name}</span>
              <small className={template.canRegister ? 'ready' : ''}>
                {supportLabel(template)}
              </small>
            </div>
          ))}
        </div>
      </details>

      {busy === 'load' ? (
        <p className="empty-state">Provider 정보를 불러오는 중…</p>
      ) : connections.length === 0 ? (
        <p className="empty-state">등록된 Provider 연결이 없습니다.</p>
      ) : (
        <div className="provider-list">
          {connections.map((connection) => {
            const enabledModels = connection.models.filter(
              (model) => model.isEnabled,
            ).length;
            return (
              <article className="provider-card" key={connection.id}>
                <div className="provider-card-header">
                  <div>
                    <div className="provider-title-row">
                      <span
                        className={
                          connection.isEnabled
                            ? 'account-status active'
                            : 'account-status'
                        }
                      >
                        {connection.isEnabled ? '활성' : '비활성'}
                      </span>
                      <h3>{connection.name}</h3>
                    </div>
                    <p>
                      {connection.templateId} · 키 ••••
                      {connection.credentialHint || '비공개'} · 모델{' '}
                      {enabledModels}/{connection.models.length} 활성
                    </p>
                  </div>
                  <div className="row-actions">
                    <button
                      type="button"
                      disabled={!!busy}
                      onClick={() =>
                        setEditing(
                          editing === connection.id ? null : connection.id,
                        )
                      }
                    >
                      {editing === connection.id ? '수정 닫기' : '수정'}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setExpanded(
                          expanded === connection.id ? null : connection.id,
                        )
                      }
                    >
                      {expanded === connection.id ? '모델 접기' : '모델 관리'}
                    </button>
                    <button
                      type="button"
                      onClick={() => syncModels(connection)}
                      disabled={busy === connection.id}
                    >
                      동기화
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleConnection(connection)}
                      disabled={busy === connection.id}
                    >
                      {connection.isEnabled ? '비활성화' : '활성화'}
                    </button>
                    <button
                      type="button"
                      className="danger-button"
                      disabled={!!busy}
                      onClick={() => deleteConnection(connection)}
                    >
                      삭제
                    </button>
                  </div>
                </div>
                {editing === connection.id &&
                  (connection.kind === 'custom' ? (
                    <CustomProviderForm
                      connection={connection}
                      onSaved={savedConnection}
                      onCancel={() => setEditing(null)}
                    />
                  ) : (
                    <form
                      className="n11-form"
                      onSubmit={(event) => editBuiltin(event, connection)}
                    >
                      <fieldset disabled={busy === connection.id}>
                        <label>
                          연결 이름
                          <input
                            name="name"
                            defaultValue={connection.name}
                            required
                            maxLength={100}
                          />
                        </label>
                        {templates.find((t) => t.id === connection.templateId)
                          ?.authType !== 'none' && (
                          <label>
                            새 API 키
                            <input
                              name="apiKey"
                              type="password"
                              autoComplete="new-password"
                              maxLength={4096}
                              placeholder="유지하려면 비워두세요"
                            />
                          </label>
                        )}
                        <button type="submit">연결 저장</button>
                        <button type="button" onClick={() => setEditing(null)}>
                          취소
                        </button>
                      </fieldset>
                    </form>
                  ))}
                {expanded === connection.id && (
                  <div className="provider-model-list">
                    {connection.kind === 'custom' && (
                      <>
                        <ProviderDiagnostics
                          key={JSON.stringify(connection.diagnostics)}
                          connection={connection}
                          onChanged={load}
                        />
                      </>
                    )}
                    <label>
                      모델 검색
                      <input
                        type="search"
                        maxLength={255}
                        placeholder="모델 ID 또는 표시 이름"
                        value={modelQueries[connection.id] ?? ''}
                        onChange={(event) =>
                          setModelQueries((current) => ({
                            ...current,
                            [connection.id]: event.target.value,
                          }))
                        }
                      />
                    </label>
                    <small role="status">
                      {filteredModels(connection).length} /{' '}
                      {connection.models.length}개 모델
                    </small>
                    {filteredModels(connection).length === 0 && (
                      <p>일치하는 모델이 없습니다.</p>
                    )}
                    {filteredModels(connection)
                      .sort(
                        (a, b) =>
                          modelNames.compare(
                            a.displayName || a.modelId,
                            b.displayName || b.modelId,
                          ) ||
                          modelNames.compare(a.modelId, b.modelId) ||
                          a.id.localeCompare(b.id),
                      )
                      .map((model) => (
                        <div
                          className={
                            model.isAvailable
                              ? 'provider-model'
                              : 'provider-model unavailable'
                          }
                          key={model.id}
                        >
                          <div>
                            <strong>
                              {model.displayName || model.modelId}
                            </strong>
                            <small>{model.modelId}</small>
                          </div>
                          {connection.kind === 'custom' && (
                            <div className="row-actions">
                              <button
                                type="button"
                                disabled={!!busy}
                                onClick={() =>
                                  setEditingModel(
                                    editingModel === model.id ? null : model.id,
                                  )
                                }
                              >
                                모델 수정
                              </button>
                              <button
                                type="button"
                                className="danger-button"
                                disabled={!!busy}
                                onClick={() =>
                                  deleteModel(connection.id, model)
                                }
                              >
                                모델 삭제
                              </button>
                            </div>
                          )}
                          {connection.kind === 'custom' &&
                            editingModel === model.id && (
                              <CustomModelForm
                                model={model}
                                busy={!!busy}
                                onCancel={() => setEditingModel(null)}
                                onSave={(patch) =>
                                  updateModel(connection.id, model, patch)
                                }
                              />
                            )}
                          <label className="provider-model-capability">
                            <input
                              type="checkbox"
                              checked={model.supportsImageInput}
                              onChange={(event) =>
                                void updateModel(connection.id, model, {
                                  supportsImageInput: event.target.checked,
                                })
                              }
                              disabled={!model.isAvailable || busy === model.id}
                            />
                            이미지 입력
                          </label>
                          <ModelReasoningForm
                            key={JSON.stringify(model.reasoningConfig ?? null)}
                            value={model.reasoningConfig ?? null}
                            protocol={
                              connection.templateId === 'anthropic'
                                ? 'anthropic'
                                : connection.templateId === 'google'
                                  ? 'gemini'
                                  : 'openai'
                            }
                            busy={!!busy || !model.isAvailable}
                            onSave={(reasoningConfig) =>
                              updateModel(connection.id, model, {
                                reasoningConfig,
                              })
                            }
                          />
                          <label className="provider-model-capability">
                            <input
                              type="checkbox"
                              checked={model.supportsWebSearch}
                              onChange={(event) =>
                                void updateModel(connection.id, model, {
                                  supportsWebSearch: event.target.checked,
                                })
                              }
                              disabled={
                                !model.isAvailable ||
                                busy === model.id ||
                                !supportsNativeWebSearch(connection.templateId)
                              }
                            />
                            웹 검색
                          </label>
                          <button
                            className={
                              model.isEnabled
                                ? 'provider-model-enabled'
                                : undefined
                            }
                            type="button"
                            onClick={() =>
                              updateModel(connection.id, model, {
                                isEnabled: !model.isEnabled,
                              })
                            }
                            disabled={!model.isAvailable || busy === model.id}
                          >
                            {model.isEnabled ? '사용 중' : '사용 안 함'}
                          </button>
                        </div>
                      ))}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
