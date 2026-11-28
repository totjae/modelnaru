import type { ProviderTemplate } from './provider-catalog.js';
import type { ModelReasoningConfig } from './model-reasoning.js';

export type ProviderParameterKey =
  | 'frequencyPenalty'
  | 'maxOutputTokens'
  | 'outputTokenParameter'
  | 'outputEffort'
  | 'presencePenalty'
  | 'reasoningEffort'
  | 'seed'
  | 'stopSequences'
  | 'temperature'
  | 'thinkingBudget'
  | 'thinkingDisplay'
  | 'thinkingLevel'
  | 'topK'
  | 'topP'
  | 'verbosity';

export interface ProviderParameterField {
  key: ProviderParameterKey;
  maximum?: number;
  minimum?: number;
  options?: string[];
  step?: number;
  type: 'integer' | 'number' | 'select' | 'string-list';
}

export interface ProviderParameterPolicy {
  disabledFields?: Array<{ key: ProviderParameterKey; reason: string }>;
  fields: ProviderParameterField[];
  profile: 'anthropic' | 'gemini' | 'novelai' | 'openai' | 'openai-reasoning';
}

export interface ProviderGenerationParameters {
  frequencyPenalty?: number;
  maxOutputTokens?: number;
  outputTokenParameter?: 'auto' | 'max_tokens' | 'max_completion_tokens';
  outputEffort?: string;
  presencePenalty?: number;
  reasoningEffort?: string;
  seed?: number;
  stopSequences?: string[];
  temperature?: number;
  thinkingBudget?: number;
  thinkingDisplay?: string;
  thinkingLevel?: string;
  topK?: number;
  topP?: number;
  verbosity?: string;
}

const maxOutput: ProviderParameterField = {
  key: 'maxOutputTokens',
  maximum: 131_072,
  minimum: 1,
  step: 1,
  type: 'integer',
};
const temperature = (maximum: number): ProviderParameterField => ({
  key: 'temperature',
  maximum,
  minimum: 0,
  step: 0.01,
  type: 'number',
});
const topP: ProviderParameterField = {
  key: 'topP',
  maximum: 1,
  minimum: 0,
  step: 0.01,
  type: 'number',
};
const topK: ProviderParameterField = {
  key: 'topK',
  maximum: 1_000,
  minimum: 0,
  step: 1,
  type: 'integer',
};
const frequencyPenalty: ProviderParameterField = {
  key: 'frequencyPenalty',
  maximum: 2,
  minimum: -2,
  step: 0.01,
  type: 'number',
};
const presencePenalty: ProviderParameterField = {
  key: 'presencePenalty',
  maximum: 2,
  minimum: -2,
  step: 0.01,
  type: 'number',
};
const seed: ProviderParameterField = {
  key: 'seed',
  maximum: 2_147_483_647,
  minimum: 0,
  step: 1,
  type: 'integer',
};
const stopSequences: ProviderParameterField = {
  key: 'stopSequences',
  type: 'string-list',
};

const policies: Record<
  ProviderParameterPolicy['profile'],
  ProviderParameterPolicy
> = {
  anthropic: {
    fields: [
      maxOutput,
      temperature(1),
      topP,
      topK,
      stopSequences,
      {
        key: 'thinkingBudget',
        maximum: 131_072,
        minimum: 0,
        step: 1,
        type: 'integer',
      },
      {
        key: 'thinkingDisplay',
        options: ['summarized', 'omitted'],
        type: 'select',
      },
      {
        key: 'outputEffort',
        options: ['low', 'medium', 'high', 'max'],
        type: 'select',
      },
    ],
    profile: 'anthropic',
  },
  gemini: {
    fields: [
      maxOutput,
      temperature(2),
      topP,
      topK,
      frequencyPenalty,
      presencePenalty,
      seed,
      stopSequences,
      {
        key: 'thinkingBudget',
        maximum: 131_072,
        minimum: 0,
        step: 1,
        type: 'integer',
      },
      {
        key: 'thinkingLevel',
        options: ['minimal', 'low', 'medium', 'high'],
        type: 'select',
      },
    ],
    profile: 'gemini',
  },
  novelai: {
    fields: [
      maxOutput,
      temperature(2),
      topP,
      topK,
      frequencyPenalty,
      presencePenalty,
      stopSequences,
      {
        key: 'thinkingBudget',
        maximum: 1,
        minimum: 0,
        step: 1,
        type: 'integer',
      },
    ],
    profile: 'novelai',
  },
  openai: {
    fields: [
      maxOutput,
      temperature(2),
      topP,
      frequencyPenalty,
      presencePenalty,
      seed,
      stopSequences,
    ],
    profile: 'openai',
  },
  'openai-reasoning': {
    fields: [
      maxOutput,
      temperature(2),
      topP,
      frequencyPenalty,
      presencePenalty,
      {
        key: 'reasoningEffort',
        options: ['none', 'minimal', 'low', 'medium', 'high', 'xhigh'],
        type: 'select',
      },
      {
        key: 'verbosity',
        options: ['low', 'medium', 'high'],
        type: 'select',
      },
      seed,
      stopSequences,
    ],
    profile: 'openai-reasoning',
  },
};

function profileFor(
  template: ProviderTemplate,
  modelId: string,
): ProviderParameterPolicy['profile'] {
  const configured = template.parameterProfile;
  if (
    configured === 'anthropic' ||
    configured === 'gemini' ||
    configured === 'novelai'
  ) {
    return configured;
  }
  const normalized = modelId.toLowerCase();
  if (configured === 'routed') {
    if (/(?:claude|opus|sonnet|haiku|fable|mythos)/u.test(normalized)) {
      return 'anthropic';
    }
    if (normalized.includes('gemini')) return 'gemini';
  }
  if (/^(?:gpt-5|o[134](?:-|$))/u.test(normalized)) {
    return 'openai-reasoning';
  }
  return 'openai';
}

function modelParameterPolicy(
  template: ProviderTemplate,
  modelId: string,
): ProviderParameterPolicy {
  const policy = policies[profileFor(template, modelId)];
  if (policy.profile === 'openai-reasoning') {
    return {
      ...policy,
      disabledFields: ['temperature', 'topP'].map((key) => ({
        key: key as ProviderParameterKey,
        reason:
          '이 추론 모델은 sampling 값을 지원하지 않아 Provider 기본값을 사용합니다.',
      })),
    };
  }
  if (
    policy.profile === 'anthropic' &&
    usesAdaptiveAnthropicThinking(modelId)
  ) {
    return {
      ...policy,
      disabledFields: ['temperature', 'topP', 'topK'].map((key) => ({
        key: key as ProviderParameterKey,
        reason: '이 모델의 adaptive thinking에서는 적용되지 않습니다.',
      })),
    };
  }
  return policy;
}

// The model family does not guarantee that the configured transport carries every field.
export function providerParameterPolicy(
  template: ProviderTemplate,
  modelId: string,
  reasoningConfig?: ModelReasoningConfig | null,
): ProviderParameterPolicy {
  let policy = modelParameterPolicy(template, modelId);
  if (reasoningConfig) {
    if (reasoningConfig.mode === 'openai-effort')
      policy =
        policy.profile === 'openai-reasoning'
          ? { ...policies.openai, fields: policy.fields }
          : policies.openai;
    const keys = [
      'reasoningEffort',
      'thinkingBudget',
      'thinkingLevel',
      'thinkingDisplay',
      'outputEffort',
    ];
    const fields = policy.fields.filter((field) => !keys.includes(field.key));
    let disabledFields = (policy.disabledFields ?? []).filter(
      (field) => !keys.includes(field.key),
    );
    const mode = reasoningConfig.mode;
    if (mode === 'openai-effort') {
      fields.push({
        key: 'reasoningEffort',
        type: 'select',
        options: reasoningConfig.options,
      });
      disabledFields = disabledFields.filter(
        (field) => !['temperature', 'topP'].includes(field.key),
      );
      if (!reasoningConfig.allowSampling)
        disabledFields.push(
          ...(['temperature', 'topP'] as const).map((key) => ({
            key,
            reason:
              '관리자가 이 모델의 추론 모드에서 sampling을 지원하지 않도록 설정했습니다.',
          })),
        );
      policy = { ...policy, profile: 'openai-reasoning' };
    } else if (mode === 'gemini-level' || mode === 'anthropic-adaptive') {
      fields.push({
        key: mode === 'gemini-level' ? 'thinkingLevel' : 'outputEffort',
        type: 'select',
        options: reasoningConfig.options,
      });
      if (mode === 'anthropic-adaptive')
        disabledFields.push(
          ...(['temperature', 'topP', 'topK'] as const).map((key) => ({
            key,
            reason: 'Adaptive thinking에서는 sampling을 설정하지 않습니다.',
          })),
        );
    } else if (mode === 'gemini-budget' || mode === 'anthropic-budget') {
      fields.push({
        key: 'thinkingBudget',
        type: 'integer',
        step: 1,
        minimum: reasoningConfig.minimum,
        maximum: reasoningConfig.maximum,
      });
      if (mode === 'anthropic-budget') {
        fields.push({
          key: 'thinkingDisplay',
          type: 'select',
          options: ['summarized', 'omitted'],
        });
        disabledFields = disabledFields.filter(
          (field) => !['temperature', 'topP', 'topK'].includes(field.key),
        );
      }
    }
    policy = { ...policy, fields, disabledFields };
  }
  if (
    template.defaultFormat === 'openai' &&
    template.parameterProfile !== 'novelai'
  ) {
    policy = {
      ...policy,
      fields: policy.fields.flatMap((field) =>
        field.key === 'maxOutputTokens'
          ? [
              field,
              {
                key: 'outputTokenParameter',
                type: 'select',
                options: ['auto', 'max_tokens', 'max_completion_tokens'],
              } satisfies ProviderParameterField,
            ]
          : [field],
      ),
    };
  }
  const unsupported =
    template.defaultFormat !== 'anthropic' &&
    template.defaultFormat !== 'gemini'
      ? policy.fields.filter(({ key }) =>
          [
            'outputEffort',
            'thinkingDisplay',
            'thinkingLevel',
            ...(template.parameterProfile === 'novelai'
              ? []
              : ['topK', 'thinkingBudget']),
          ].includes(key),
        )
      : [];
  return {
    ...policy,
    disabledFields: [
      ...(policy.disabledFields ?? []),
      ...unsupported.map(({ key }) => ({
        key,
        reason: '현재 Provider의 요청 형식에서 전송을 지원하지 않습니다.',
      })),
    ],
  };
}

export class ProviderParameterValidationError extends Error {}

function usesAdaptiveAnthropicThinking(modelId: string): boolean {
  return /(?:fable|mythos)-5|opus-(?:4[.-][7-9]|5)|sonnet-5/u.test(
    modelId.toLowerCase(),
  );
}

export function normalizeProviderParameters(
  template: ProviderTemplate,
  modelId: string,
  input: ProviderGenerationParameters,
  reasoningConfig?: ModelReasoningConfig | null,
): ProviderGenerationParameters {
  const policy = providerParameterPolicy(template, modelId, reasoningConfig);
  const fields = new Map(policy.fields.map((field) => [field.key, field]));
  const output: ProviderGenerationParameters = {};
  for (const [rawKey, value] of Object.entries(input)) {
    if (value === undefined) continue;
    const key = rawKey as ProviderParameterKey;
    const field = fields.get(key);
    if (!field)
      throw new ProviderParameterValidationError(
        `Unsupported parameter: ${key}`,
      );
    if (field.type === 'number' || field.type === 'integer') {
      if (
        typeof value !== 'number' ||
        !Number.isFinite(value) ||
        (field.type === 'integer' && !Number.isInteger(value)) ||
        (field.minimum !== undefined && value < field.minimum) ||
        (field.maximum !== undefined && value > field.maximum)
      ) {
        throw new ProviderParameterValidationError(`Invalid parameter: ${key}`);
      }
      Object.assign(output, { [key]: value });
    } else if (field.type === 'select') {
      if (typeof value !== 'string' || !field.options?.includes(value)) {
        throw new ProviderParameterValidationError(`Invalid parameter: ${key}`);
      }
      Object.assign(output, { [key]: value });
    } else {
      if (
        !Array.isArray(value) ||
        value.length > 16 ||
        value.some((item) => typeof item !== 'string' || item.length > 500)
      ) {
        throw new ProviderParameterValidationError(`Invalid parameter: ${key}`);
      }
      Object.assign(output, { [key]: value });
    }
  }
  if (
    policy.profile === 'anthropic' &&
    ((output.thinkingBudget ?? 0) > 0 ||
      output.outputEffort ||
      (!reasoningConfig && usesAdaptiveAnthropicThinking(modelId)))
  ) {
    delete output.temperature;
    delete output.topP;
    delete output.topK;
  }
  if (
    policy.profile === 'anthropic' &&
    !(output.thinkingBudget && output.thinkingBudget > 0)
  )
    delete output.thinkingDisplay;
  if (
    policy.profile === 'openai-reasoning' &&
    !(
      reasoningConfig?.mode === 'openai-effort' && reasoningConfig.allowSampling
    )
  ) {
    delete output.temperature;
    delete output.topP;
  }
  for (const { key } of policy.disabledFields ?? []) delete output[key];
  if (
    reasoningConfig?.mode === 'anthropic-budget' &&
    output.thinkingBudget !== undefined &&
    output.thinkingBudget >= (output.maxOutputTokens ?? 8192)
  )
    throw new ProviderParameterValidationError(
      'Thinking budget must be smaller than maximum output tokens.',
    );
  return output;
}
