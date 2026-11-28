'use client';
import { useEffect, useId, useState } from 'react';
import { ComposerPanel, useToolDraft, type ToolMemory } from './composer-tools';
import { ChatIcon } from './chat-icons';
import { parameterLabels } from './provider-parameter-fields';
import { chatApi, ChatApiError } from './chat-api';
import type { ChatTemplate, TemplateSettings } from './chat-template-types';
const labels: Record<string, string> = {
  ...parameterLabels,
  historyMessageLimit: '이력 메시지 수',
  contextTokenLimit: '문맥 토큰 한도',
  imageTokenEstimate: '이미지 한 장당 예약 토큰',
  requestTraceLimit: '전송 기록 수',
  responseTimeoutSeconds: '응답 대기 시간(초)',
  webSearchEnabled: '웹 검색',
};
interface Preview {
  settings: TemplateSettings & { defaultProviderModelId: string };
  excluded: string[];
  previewToken: string;
}
interface Draft {
  query: string;
  selected: string;
  model: string;
  preview: Preview | null;
  signature: string;
  confirmed: boolean;
  message: string;
  outcome: 'none' | 'saved' | 'unknown';
}
export function ChatTemplatePicker({
  conversationId,
  revision,
  currentModel,
  models,
  onClose,
  onApplied,
  memory,
  notify,
  disabled = false,
  onWorking,
  onRefresh,
}: {
  conversationId: string;
  revision: string;
  currentModel: string;
  models: { id: string; modelId: string; connectionName: string }[];
  onClose: () => void;
  onApplied: (name?: string) => Promise<void>;
  memory: ToolMemory;
  notify: () => void;
  disabled?: boolean;
  onWorking: (busy: boolean) => void;
  onRefresh: () => Promise<void>;
}) {
  const searchId = useId();
  const key = `${conversationId}:template`;
  const stored = useToolDraft<Draft>(
    memory,
    key,
    revision,
    () => ({
      query: '',
      selected: '',
      model: currentModel,
      preview: null,
      signature: '',
      confirmed: false,
      message: '',
      outcome: 'none',
    }),
    notify,
  );
  const d = stored.value;
  const [templates, setTemplates] = useState<ChatTemplate[]>([]),
    [loading, setLoading] = useState(true),
    [preparing, setPreparing] = useState(false),
    [busy, setBusy] = useState(false),
    [retry, setRetry] = useState(0);
  const template = templates.find((t) => t.id === d.selected);
  const signature = JSON.stringify([
    conversationId,
    revision,
    template?.id,
    template?.version,
    d.model,
  ]);
  const ready = !!d.preview && d.signature === signature;
  const change = (patch: Partial<Draft>, dirty = !!d.selected) =>
    stored.update((v) => ({ ...v, ...patch }), dirty);
  useEffect(() => {
    const abort = new AbortController();
    setLoading(true);
    chatApi<{ templates: ChatTemplate[] }>('/api/chat-templates', {
      signal: abort.signal,
    })
      .then((value) => {
        if (!abort.signal.aborted) setTemplates(value.templates);
      })
      .catch((e) => {
        if (!abort.signal.aborted)
          change({
            message:
              e instanceof Error ? e.message : '목록을 불러오지 못했습니다.',
          });
      })
      .finally(() => {
        if (!abort.signal.aborted) setLoading(false);
      });
    return () => abort.abort();
  }, [retry]);
  useEffect(() => {
    setPreparing(false);
    if (
      !template ||
      !models.some((m) => m.id === d.model) ||
      ready ||
      d.outcome !== 'none'
    )
      return;
    const abort = new AbortController();
    setPreparing(true);
    change({ preview: null, confirmed: false, message: '' });
    chatApi<Preview>(`/api/conversations/${conversationId}/template-preview`, {
      method: 'POST',
      body: {
        templateId: template.id,
        templateVersion: template.version,
        settingsRevision: revision,
        providerModelId: d.model,
      },
      signal: abort.signal,
    })
      .then((preview) => {
        if (!abort.signal.aborted) change({ preview, signature, message: '' });
      })
      .catch((e) => {
        if (!abort.signal.aborted)
          change({
            preview: null,
            signature: '',
            message:
              e instanceof Error
                ? e.message
                : '미리보기를 불러오지 못했습니다.',
          });
      })
      .finally(() => {
        if (!abort.signal.aborted) setPreparing(false);
      });
    return () => abort.abort();
  }, [conversationId, revision, d.selected, d.model, template?.version, retry]);
  const cancel = () => {
    memory.delete(key);
    notify();
    onClose();
  };
  const reloadApplied = async () => {
    setBusy(true);
    onWorking(true);
    try {
      await onApplied(d.outcome === 'saved' ? template?.name : undefined);
      cancel();
    } catch {
      change({
        message:
          '저장 결과를 불러오지 못했습니다. 대화 설정을 다시 확인해 주세요.',
      });
    } finally {
      setBusy(false);
      onWorking(false);
    }
  };
  const refreshPreview = async () => {
    setBusy(true);
    onWorking(true);
    change({ preview: null, signature: '', confirmed: false, message: '' });
    try {
      await onRefresh();
      setRetry((v) => v + 1);
    } catch {
      change({
        message: '최신 대화 설정을 불러오지 못했습니다. 다시 시도하세요.',
      });
    } finally {
      setBusy(false);
      onWorking(false);
    }
  };
  const apply = async () => {
    if (
      !template ||
      !ready ||
      !d.preview ||
      busy ||
      disabled ||
      preparing ||
      d.outcome !== 'none' ||
      stored.stale ||
      (d.preview.excluded.length && !d.confirmed)
    )
      return;
    setBusy(true);
    onWorking(true);
    change({ message: '' });
    try {
      await chatApi(`/api/conversations/${conversationId}/template-apply`, {
        method: 'POST',
        body: {
          templateId: template.id,
          templateVersion: template.version,
          settingsRevision: revision,
          providerModelId: d.model,
          previewToken: d.preview.previewToken,
        },
      });
    } catch (e) {
      const unknown = !(e instanceof ChatApiError) || e.status >= 500;
      change({
        preview: null,
        signature: '',
        confirmed: false,
        outcome: unknown ? 'unknown' : 'none',
        message: unknown
          ? '적용 응답을 확인하지 못했습니다. 다시 적용하기 전에 대화 설정을 확인해 주세요.'
          : e.message,
      });
      setBusy(false);
      onWorking(false);
      return;
    }
    change({ outcome: 'saved' });
    try {
      await onApplied(template.name);
      cancel();
    } catch {
      change({
        message:
          '템플릿은 적용됐지만 최신 설정을 불러오지 못했습니다. 다시 적용하지 말고 설정을 확인해 주세요.',
      });
    } finally {
      setBusy(false);
      onWorking(false);
    }
  };
  const available = templates.filter((t) =>
    `${t.name} ${t.description}`
      .toLocaleLowerCase()
      .includes(d.query.toLocaleLowerCase()),
  );
  return (
    <ComposerPanel
      id="composer-template"
      label="템플릿 선택"
      onCollapse={onClose}
      disabled={busy}
      kind="template"
    >
      <div className="template-picker-body">
        <p className="reasoning-description">
          대화 기본값에 적용 · 커스텀 추론 유지
        </p>
        <div className="template-inline-grid">
          <div className="template-inline-list">
            <div className="template-search-heading">
              <label htmlFor={searchId}>템플릿 검색</label>
              <button
                type="button"
                disabled={busy || preparing || d.outcome !== 'none'}
                onClick={() => void refreshPreview()}
                aria-label="목록·미리보기 새로고침"
                title="목록·미리보기 새로고침"
                className="template-refresh"
              >
                <ChatIcon name="retry" />
              </button>
            </div>
            <input
              id={searchId}
              value={d.query}
              disabled={busy}
              onChange={(e) => change({ query: e.target.value })}
            />
            <div className="template-options">
              {loading ? (
                <p role="status">템플릿 목록을 불러오는 중…</p>
              ) : !templates.length ? (
                <p>사용 가능한 템플릿이 없습니다.</p>
              ) : !available.length ? (
                <p>검색 조건에 맞는 템플릿이 없습니다.</p>
              ) : (
                available.map((t) => (
                  <button
                    type="button"
                    key={t.id}
                    disabled={busy || disabled || d.outcome !== 'none'}
                    aria-pressed={t.id === d.selected}
                    title={t.description}
                    onClick={() => {
                      if (t.id === d.selected) return;
                      stored.rebase();
                      change(
                        {
                          selected: t.id,
                          model: t.providerModelId ?? currentModel,
                          preview: null,
                          signature: '',
                          confirmed: false,
                          message: '',
                          outcome: 'none',
                        },
                        true,
                      );
                    }}
                  >
                    <strong>{t.name}</strong>
                    <small>
                      {t.modelUnavailable
                        ? '지정 모델 사용 불가'
                        : (models.find((m) => m.id === t.providerModelId)
                            ?.modelId ?? '현재 모델')}
                    </small>
                  </button>
                ))
              )}
            </div>
          </div>
          <div className="template-inline-preview" hidden={!template}>
            {!template ? (
              <p>목록에서 템플릿을 선택하면 적용 내용을 확인할 수 있습니다.</p>
            ) : (
              <>
                <h3>{template.name}</h3>
                <p className="template-overview">
                  {template.description ||
                    '저장된 프롬프트와 설정을 대화에 적용합니다.'}
                </p>
                {template.modelUnavailable && (
                  <p role="status">
                    지정 모델을 사용할 수 없습니다. 현재 모델 또는 허용된 모델을
                    선택해 적용하세요.
                  </p>
                )}
                {preparing && <p role="status">적용 내용을 확인하는 중…</p>}
                <details key={template.id} className="template-preview-details">
                  <summary>적용 내용 자세히 보기</summary>
                  {template.description && <p>{template.description}</p>}
                  <label>
                    적용할 모델
                    <select
                      value={d.model}
                      disabled={busy || disabled || d.outcome !== 'none'}
                      onChange={(e) =>
                        change({
                          model: e.target.value,
                          preview: null,
                          signature: '',
                          confirmed: false,
                        })
                      }
                    >
                      <option value="">모델 선택</option>
                      {models.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.connectionName} · {m.modelId}
                        </option>
                      ))}
                    </select>
                  </label>
                  {ready && d.preview && (
                    <div className="template-preview">
                      <h4>시스템 프롬프트</h4>
                      <pre>
                        {d.preview.settings.systemPrompt ||
                          '(시스템 프롬프트 없음)'}
                      </pre>
                      <h4>적용될 설정</h4>
                      <dl>
                        {Object.entries({
                          ...d.preview.settings,
                          ...d.preview.settings.generationParameters,
                        })
                          .filter(
                            ([key]) =>
                              ![
                                'systemPrompt',
                                'defaultProviderModelId',
                                'settingsRevision',
                                'generationParameters',
                              ].includes(key),
                          )
                          .map(([key, value]) => (
                            <div key={key}>
                              <dt>{labels[key] ?? key}</dt>
                              <dd>
                                {typeof value === 'boolean'
                                  ? value
                                    ? '사용'
                                    : '사용 안 함'
                                  : Array.isArray(value)
                                    ? value.join(', ')
                                    : typeof value === 'string' ||
                                        typeof value === 'number'
                                      ? String(value)
                                      : ''}
                              </dd>
                            </div>
                          ))}
                      </dl>
                    </div>
                  )}
                </details>
                {ready && !!d.preview?.excluded.length && (
                  <label className="template-exclusions">
                    <input
                      type="checkbox"
                      disabled={busy || disabled}
                      checked={d.confirmed}
                      onChange={(e) => change({ confirmed: e.target.checked })}
                    />
                    이 모델에서 지원하지 않는 설정을 제외합니다:{' '}
                    {d.preview.excluded.map((k) => labels[k] ?? k).join(', ')}
                  </label>
                )}
              </>
            )}
          </div>
        </div>
        {stored.stale && d.outcome === 'none' && (
          <p role="alert">
            대화 설정이 변경됐습니다. 미리보기를 확인한 뒤{' '}
            <button
              type="button"
              disabled={busy}
              onClick={() => {
                stored.rebase();
                change({ preview: null, signature: '', confirmed: false });
                setRetry((v) => v + 1);
              }}
            >
              최신 설정 확인
            </button>
            을 누르세요.
          </p>
        )}
        {d.message && (
          <p role="alert" className="form-error">
            {d.message}
          </p>
        )}
      </div>
      <div className="template-dialog-actions">
        <button type="button" onClick={cancel} disabled={busy}>
          취소
        </button>
        {d.outcome !== 'none' ? (
          <button
            type="button"
            onClick={() => void reloadApplied()}
            disabled={busy}
          >
            대화 설정 다시 불러오기
          </button>
        ) : (
          <button
            type="button"
            className="reasoning-apply"
            disabled={
              disabled ||
              busy ||
              preparing ||
              !ready ||
              stored.stale ||
              !!(d.preview?.excluded.length && !d.confirmed)
            }
            onClick={() => void apply()}
          >
            {busy ? '적용 중…' : '적용'}
          </button>
        )}
      </div>
    </ComposerPanel>
  );
}
