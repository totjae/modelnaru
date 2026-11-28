import type {
  ParameterField,
  ParameterPolicy,
} from './provider-parameter-fields';

export interface ReasoningModel {
  reasoningProtocol?: 'openai' | 'gemini' | 'anthropic' | 'novelai';
  parameterPolicy?: ParameterPolicy;
}
export type ChatReasoning = {
  mode:
    | 'openai-effort'
    | 'gemini-level'
    | 'gemini-budget'
    | 'anthropic-adaptive'
    | 'anthropic-budget'
    | 'novelai-toggle';
  value: string | number;
  effortOverride?: string;
  tokenParameter?: 'auto' | 'max_tokens' | 'max_completion_tokens';
};
export const reasoningKeys = [
  'reasoningEffort',
  'thinkingBudget',
  'thinkingLevel',
  'outputEffort',
];
export const effortLabels: Record<string, string> = {
  none: '끄기',
  minimal: '최소',
  low: '낮음',
  medium: '보통',
  high: '높음',
  xhigh: '매우 높음',
  max: '최대',
};
export const modeLabels: Record<ChatReasoning['mode'], string> = {
  'openai-effort': '추론 수준',
  'gemini-level': '추론 수준',
  'gemini-budget': '추론 토큰',
  'anthropic-adaptive': '추론 수준 (Adaptive)',
  'anthropic-budget': '추론 토큰',
  'novelai-toggle': '추론 사용',
};
export function customReasoningModes(
  model: ReasoningModel,
): ChatReasoning['mode'][] {
  const protocol =
    model.reasoningProtocol ??
    (model.parameterPolicy?.profile === 'novelai'
      ? 'novelai'
      : model.parameterPolicy?.profile === 'gemini'
        ? 'gemini'
        : model.parameterPolicy?.profile === 'anthropic'
          ? 'anthropic'
          : 'openai');
  if (protocol === 'gemini') return ['gemini-level', 'gemini-budget'];
  if (protocol === 'anthropic')
    return ['anthropic-adaptive', 'anthropic-budget'];
  if (protocol === 'novelai') return ['novelai-toggle'];
  return ['openai-effort'];
}
export function customReasoningField(
  mode: ChatReasoning['mode'],
): ParameterField {
  if (mode === 'openai-effort')
    return {
      key: 'reasoningEffort',
      type: 'select',
      options: ['none', 'minimal', 'low', 'medium', 'high', 'xhigh', 'max'],
    };
  if (mode === 'gemini-level')
    return {
      key: 'thinkingLevel',
      type: 'select',
      options: ['minimal', 'low', 'medium', 'high'],
    };
  if (mode === 'anthropic-adaptive')
    return {
      key: 'outputEffort',
      type: 'select',
      options: ['low', 'medium', 'high', 'xhigh', 'max'],
    };
  return {
    key: 'thinkingBudget',
    type: 'integer',
    minimum: mode === 'anthropic-budget' ? 1024 : 0,
    maximum: mode === 'novelai-toggle' ? 1 : 131072,
  };
}
export function defaultReasoningFields(model: ReasoningModel) {
  return (
    model.parameterPolicy?.fields.filter(
      (f) =>
        reasoningKeys.includes(f.key) &&
        !model.parameterPolicy?.disabledFields?.some((d) => d.key === f.key),
    ) ?? []
  );
}
export function reasoningSteps(field: ParameterField): (number | string)[] {
  if (field.options) return field.options;
  const minimum = field.minimum ?? 0,
    maximum = field.maximum ?? 131072;
  return [
    ...new Set([
      minimum,
      0,
      1024,
      2048,
      4096,
      8192,
      16384,
      32768,
      65536,
      maximum,
    ]),
  ]
    .filter((v) => v >= minimum && v <= maximum)
    .sort((a, b) => a - b);
}
export function reasoningValueLabel(
  value: string | number | undefined,
  field?: ParameterField,
) {
  if (value === undefined) return '자동';
  if (typeof value === 'string') return effortLabels[value] ?? value;
  if (field?.maximum === 1) return value ? '켜기' : '끄기';
  return Number.isFinite(value)
    ? `${value.toLocaleString()} 토큰`
    : '값을 입력하세요';
}
export function withDefaultReasoning(
  parameters: Record<string, unknown>,
  key: string,
  value: string | number | undefined,
) {
  const result = { ...parameters };
  for (const name of reasoningKeys) delete result[name];
  if (key !== 'thinkingBudget' || !(Number(value) > 0))
    delete result.thinkingDisplay;
  if (value !== undefined) result[key] = value;
  return result;
}
