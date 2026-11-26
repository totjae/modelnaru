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
      (k) => !['mode', 'value', 'tokenParameter'].includes(k),
    )
  )
    return;
  const mode = raw.mode;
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
  if (mode === 'openai-effort') {
    config = {
      mode,
      options: [...reasoningOptions[mode]],
      allowSampling: false,
      tokenParameter: reasoning.tokenParameter ?? 'auto',
    };
    values.reasoningEffort = reasoning.value as string;
  } else if (mode === 'gemini-level' || mode === 'anthropic-adaptive') {
    config = { mode, options: [...reasoningOptions[mode]] };
    if (mode === 'gemini-level')
      values.thinkingLevel = reasoning.value as string;
    else values.outputEffort = reasoning.value as string;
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
