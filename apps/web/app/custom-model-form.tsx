'use client';

import type { FormEvent } from 'react';
import type { ProviderModel } from './provider-manager';

export function CustomModelForm({
  model,
  busy,
  onSave,
  onCancel,
}: {
  model: ProviderModel;
  busy: boolean;
  onSave: (patch: {
    modelId: string;
    displayName: string | null;
    contextWindow: number | null;
    maxOutputTokens: number | null;
  }) => Promise<void>;
  onCancel: () => void;
}) {
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const text = (key: string) => {
      const value = data.get(key);
      return typeof value === 'string' ? value : '';
    };
    void onSave({
      modelId: text('modelId'),
      displayName: text('displayName') || null,
      contextWindow: text('contextWindow')
        ? Number(text('contextWindow'))
        : null,
      maxOutputTokens: text('maxOutputTokens')
        ? Number(text('maxOutputTokens'))
        : null,
    });
  }
  return (
    <form className="n11-form custom-model-form" onSubmit={submit}>
      <fieldset disabled={busy}>
        <label>
          모델 ID
          <input
            name="modelId"
            required
            maxLength={255}
            defaultValue={model.modelId}
          />
        </label>
        <label>
          표시 이름
          <input
            name="displayName"
            maxLength={255}
            defaultValue={model.displayName ?? ''}
          />
        </label>
        <label>
          컨텍스트 한도
          <input
            name="contextWindow"
            type="number"
            min={1}
            max={2147483647}
            defaultValue={model.contextWindow ?? ''}
          />
        </label>
        <label>
          출력 토큰 한도
          <input
            name="maxOutputTokens"
            type="number"
            min={1}
            max={2147483647}
            defaultValue={model.maxOutputTokens ?? ''}
          />
        </label>
        <small>
          수정한 정보는 모델 목록을 다시 조회해도 유지됩니다. 한도를 비우면
          미설정으로 저장합니다.
        </small>
        <div className="row-actions">
          <button type="submit">모델 저장</button>
          <button type="button" onClick={onCancel}>
            취소
          </button>
        </div>
      </fieldset>
    </form>
  );
}
