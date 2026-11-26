import type { ProviderTemplate } from './provider-catalog.js';

export const reasoningOptions = {
  'openai-effort': ['none', 'minimal', 'low', 'medium', 'high', 'xhigh', 'max'],
  'gemini-level': ['minimal', 'low', 'medium', 'high'],
  'anthropic-adaptive': ['low', 'medium', 'high', 'xhigh', 'max'],
} as const;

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

export class ModelReasoningInputError extends Error {}

export function parseModelReasoning(
  value: unknown,
  template?: ProviderTemplate,
): ModelReasoningConfig | null {
  if (value === null) return null;
  const invalid = (): never => {
    throw new ModelReasoningInputError(
      'Invalid model reasoning configuration.',
    );
  };
  if (!value || typeof value !== 'object' || Array.isArray(value))
    return invalid();
  const raw = value as Record<string, unknown>;
  const mode = raw.mode;
  if (
    typeof mode !== 'string' ||
    ![
      'unsupported',
      'openai-effort',
      'gemini-level',
      'gemini-budget',
      'anthropic-budget',
      'anthropic-adaptive',
    ].includes(mode)
  )
    return invalid();
  if (template && mode !== 'unsupported') {
    const protocol =
      template.defaultFormat === 'anthropic'
        ? 'anthropic'
        : template.defaultFormat === 'gemini'
          ? 'gemini'
          : 'openai';
    if (!mode.startsWith(protocol + '-')) return invalid();
  }
  const keys =
    mode === 'unsupported'
      ? ['mode']
      : mode.endsWith('-budget')
        ? ['mode', 'minimum', 'maximum']
        : mode === 'openai-effort'
          ? ['mode', 'options', 'allowSampling', 'tokenParameter']
          : ['mode', 'options'];
  if (Object.keys(raw).some((key) => !keys.includes(key))) return invalid();
  if (mode === 'unsupported') return { mode };
  if (mode === 'gemini-budget' || mode === 'anthropic-budget') {
    const minimum = raw.minimum,
      maximum = raw.maximum;
    if (
      typeof minimum !== 'number' ||
      typeof maximum !== 'number' ||
      !Number.isInteger(minimum) ||
      !Number.isInteger(maximum) ||
      minimum < (mode === 'anthropic-budget' ? 1024 : 0) ||
      maximum < minimum ||
      maximum > 131_072
    )
      return invalid();
    return { mode, minimum, maximum };
  }
  if (
    mode !== 'openai-effort' &&
    mode !== 'gemini-level' &&
    mode !== 'anthropic-adaptive'
  )
    return invalid();
  const options = raw.options;
  const allowed: readonly string[] = reasoningOptions[mode];
  if (
    !Array.isArray(options) ||
    !options.length ||
    new Set(options).size !== options.length ||
    options.some(
      (option) => typeof option !== 'string' || !allowed.includes(option),
    )
  )
    return invalid();
  const canonicalOptions = allowed.filter((option) => options.includes(option));
  if (mode === 'openai-effort') {
    if (
      typeof raw.allowSampling !== 'boolean' ||
      !['auto', 'max_tokens', 'max_completion_tokens'].includes(
        raw.tokenParameter as string,
      )
    )
      return invalid();
    return {
      mode,
      options: canonicalOptions,
      allowSampling: raw.allowSampling,
      tokenParameter: raw.tokenParameter as
        'auto' | 'max_tokens' | 'max_completion_tokens',
    };
  }
  return { mode, options: canonicalOptions };
}
