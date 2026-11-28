import type { ChatProviderRuntime } from './chat-provider.service.js';
import type { ProviderTemplate } from './provider-catalog.js';
import {
  reasoningOptions,
  type ModelReasoningConfig,
} from './model-reasoning.js';
import {
  ProviderParameterValidationError,
  type ProviderGenerationParameters,
} from './provider-parameter-policy.js';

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
export function reasoningProtocol(template: ProviderTemplate) {
  if (template.parameterProfile === 'novelai') return 'novelai';
  return template.defaultFormat === 'anthropic' ||
    template.defaultFormat === 'gemini'
    ? template.defaultFormat
    : 'openai';
}

export function parseChatReasoning(value: unknown): ChatReasoning | undefined {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return;
  const raw = value as Record<string, unknown>;
  if (
    Object.keys(raw).some(
      (k) => !['mode', 'value', 'tokenParameter', 'effortOverride'].includes(k),
    )
  )
    return;
  const mode = raw.mode;
  if (
    raw.effortOverride !== undefined &&
    (!['openai-effort', 'gemini-level', 'anthropic-adaptive'].includes(
      String(mode),
    ) ||
      typeof raw.effortOverride !== 'string' ||
      !/^[A-Za-z][A-Za-z0-9_-]{0,63}$/.test(raw.effortOverride))
  )
    return;
  if (
    raw.tokenParameter !== undefined &&
    (mode !== 'openai-effort' ||
      !['auto', 'max_tokens', 'max_completion_tokens'].includes(
        raw.tokenParameter as string,
      ))
  )
    return;
  if (
    mode === 'openai-effort' ||
    mode === 'gemini-level' ||
    mode === 'anthropic-adaptive'
  ) {
    const options: readonly string[] = reasoningOptions[mode];
    if (typeof raw.value !== 'string' || !options.includes(raw.value)) return;
  } else if (
    mode === 'gemini-budget' ||
    mode === 'anthropic-budget' ||
    mode === 'novelai-toggle'
  ) {
    if (
      typeof raw.value !== 'number' ||
      !Number.isInteger(raw.value) ||
      raw.value < (mode === 'anthropic-budget' ? 1024 : 0) ||
      raw.value > (mode === 'novelai-toggle' ? 1 : 131072)
    )
      return;
  } else return;
  return {
    mode,
    value: raw.value,
    ...(raw.effortOverride !== undefined
      ? { effortOverride: raw.effortOverride }
      : {}),
    ...(mode === 'openai-effort'
      ? {
          tokenParameter: (raw.tokenParameter ?? 'auto') as NonNullable<
            ChatReasoning['tokenParameter']
          >,
        }
      : {}),
  };
}

export function applyChatReasoning(
  runtime: ChatProviderRuntime,
  parameters: ProviderGenerationParameters,
  input?: ChatReasoning,
) {
  if (!input) return { runtime, parameters };
  const reasoning = parseChatReasoning(input);
  if (
    !reasoning ||
    !reasoning.mode.startsWith(reasoningProtocol(runtime.template) + '-')
  )
    throw new ProviderParameterValidationError(
      'Reasoning does not match the request protocol.',
    );
  const values = { ...parameters };
  for (const key of [
    'reasoningEffort',
    'thinkingBudget',
    'thinkingLevel',
    'thinkingDisplay',
    'outputEffort',
  ] as const)
    delete values[key];
  let config: ModelReasoningConfig | null;
  const mode = reasoning.mode;
  const effective = reasoning.effortOverride ?? reasoning.value;
  if (mode === 'openai-effort') {
    config = {
      mode,
      options: reasoning.effortOverride
        ? [reasoning.effortOverride]
        : [...reasoningOptions[mode]],
      allowSampling: false,
      tokenParameter: reasoning.tokenParameter ?? 'auto',
    };
    values.reasoningEffort = effective as string;
  } else if (mode === 'gemini-level' || mode === 'anthropic-adaptive') {
    config = {
      mode,
      options: reasoning.effortOverride
        ? [reasoning.effortOverride]
        : [...reasoningOptions[mode]],
    };
    if (mode === 'gemini-level') values.thinkingLevel = effective as string;
    else values.outputEffort = effective as string;
  } else if (mode === 'novelai-toggle') {
    config = null;
    values.thinkingBudget = reasoning.value as number;
  } else {
    config = {
      mode,
      minimum: mode === 'anthropic-budget' ? 1024 : 0,
      maximum: 131072,
    };
    values.thinkingBudget = reasoning.value as number;
  }
  if (mode === 'openai-effort' || mode.startsWith('anthropic-')) {
    delete values.temperature;
    delete values.topP;
    delete values.topK;
  }
  return {
    runtime: { ...runtime, reasoningConfig: config },
    parameters: values,
  };
}
