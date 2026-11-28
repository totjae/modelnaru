import { describe, expect, it } from 'vitest';

import {
  providerCatalog,
  providerTemplateById,
} from '../src/provider-catalog.js';
import {
  normalizeProviderParameters,
  providerParameterPolicy,
  type ProviderGenerationParameters,
} from '../src/provider-parameter-policy.js';
import { buildProviderStreamRequest } from '../src/chat-streaming.js';
import {
  parseModelReasoning,
  type ModelReasoningConfig,
} from '../src/model-reasoning.js';

const messages = [{ content: 'test', role: 'user' as const }];

function body(
  templateId: string,
  modelId: string,
  parameters: ProviderGenerationParameters,
  reasoningConfig?: ModelReasoningConfig | null,
) {
  const template = providerTemplateById(templateId)!;
  const request = buildProviderStreamRequest({
    apiKey: 'key',
    baseUrl: template.baseUrl ?? 'https://fixture.example.test',
    messages,
    modelId,
    parameters,
    systemPrompt: '',
    template,
    reasoningConfig: reasoningConfig ?? null,
  });
  if (typeof request.init.body !== 'string') {
    throw new Error('Expected a JSON request body');
  }
  return JSON.parse(request.init.body) as Record<string, unknown>;
}

describe('provider parameter policy', () => {
  it('selects the output token field independently of reasoning and preserves legacy fallback', () => {
    const config: ModelReasoningConfig = {
      mode: 'openai-effort',
      options: ['high'],
      allowSampling: false,
      tokenParameter: 'max_completion_tokens',
    };
    for (const [outputTokenParameter, expected] of [
      ['max_tokens', 'max_tokens'],
      ['max_completion_tokens', 'max_completion_tokens'],
      ['auto', 'max_tokens'],
    ] as const) {
      const payload = body(
        'custom-openai',
        'alias',
        { maxOutputTokens: 4096, outputTokenParameter },
        config,
      );
      expect(payload).toHaveProperty(expected, 4096);
      expect(payload).not.toHaveProperty(
        expected === 'max_tokens' ? 'max_completion_tokens' : 'max_tokens',
      );
      expect(payload).not.toHaveProperty('reasoning_effort');
      expect(payload).not.toHaveProperty('outputTokenParameter');
    }
    expect(
      body('custom-openai', 'alias', { maxOutputTokens: 4096 }, config),
    ).toHaveProperty('max_completion_tokens', 4096);
    expect(
      body('openai', 'gpt-5-mini', {
        maxOutputTokens: 4096,
        outputTokenParameter: 'auto',
      }),
    ).toHaveProperty('max_completion_tokens', 4096);
    expect(
      body('llm-gateway', 'gemini-fixture', {
        maxOutputTokens: 4096,
        outputTokenParameter: 'max_completion_tokens',
      }),
    ).toHaveProperty('max_completion_tokens', 4096);
    const fields = providerParameterPolicy(
      providerTemplateById('custom-openai')!,
      'alias',
    ).fields;
    expect(
      fields[fields.findIndex((f) => f.key === 'maxOutputTokens') + 1]?.key,
    ).toBe('outputTokenParameter');
    for (const id of ['google', 'anthropic', 'novelai']) {
      expect(() =>
        body(id, 'fixture', { outputTokenParameter: 'max_tokens' }),
      ).toThrow();
    }
    expect(() =>
      body('custom-openai', 'alias', {
        outputTokenParameter: 'other' as never,
      }),
    ).toThrow();
  });
  it('supports explicitly configured OpenAI-compatible aliases without sending unset reasoning', () => {
    const config: ModelReasoningConfig = {
      mode: 'openai-effort',
      options: ['none', 'low', 'high', 'max'],
      allowSampling: true,
      tokenParameter: 'max_completion_tokens',
    };
    expect(
      body(
        'custom-openai',
        'tenant/alias',
        {
          reasoningEffort: 'none',
          temperature: 0,
          topP: 0.5,
          maxOutputTokens: 4096,
        },
        config,
      ),
    ).toMatchObject({
      reasoning_effort: 'none',
      temperature: 0,
      top_p: 0.5,
      max_completion_tokens: 4096,
    });
    const defaults = body('custom-openai', 'tenant/alias', {}, config);
    expect(defaults).not.toHaveProperty('reasoning_effort');
    expect(defaults).not.toHaveProperty('thinking');
    expect(
      body(
        'openai',
        'gpt-5-mini',
        { reasoningEffort: 'low', verbosity: 'high' },
        config,
      ),
    ).toMatchObject({ reasoning_effort: 'low', verbosity: 'high' });
    expect(() =>
      body(
        'custom-openai',
        'tenant/alias',
        { reasoningEffort: 'medium' },
        config,
      ),
    ).toThrow('Invalid parameter');
    expect(
      body(
        'llm-gateway',
        'vendor/claude-alias',
        { reasoningEffort: 'max', maxOutputTokens: 2048 },
        { ...config, tokenParameter: 'max_tokens' },
      ),
    ).toMatchObject({ reasoning_effort: 'max', max_tokens: 2048 });
    expect(
      body(
        'custom-openai',
        'alias',
        { reasoningEffort: 'low', temperature: 0 },
        { ...config, allowSampling: false },
      ),
    ).not.toHaveProperty('temperature');
    expect(() =>
      body(
        'openai',
        'gpt-5-mini',
        { reasoningEffort: 'high' },
        { mode: 'unsupported' },
      ),
    ).toThrow('Unsupported parameter');
  });

  it('maps exclusive Gemini budget and level modes and preserves explicit zero', () => {
    const budget: ModelReasoningConfig = {
      mode: 'gemini-budget',
      minimum: 0,
      maximum: 32768,
    };
    expect(
      body('google', 'alias', { thinkingBudget: 0 }, budget),
    ).toMatchObject({
      generationConfig: { thinkingConfig: { thinkingBudget: 0 } },
    });
    expect(body('google', 'alias', {}, budget)).toMatchObject({
      generationConfig: {},
    });
    expect(() =>
      body('google', 'alias', { thinkingBudget: 32769 }, budget),
    ).toThrow();
    const level: ModelReasoningConfig = {
      mode: 'gemini-level',
      options: ['low', 'high'],
    };
    expect(
      body('google', 'alias', { thinkingLevel: 'low' }, level),
    ).toMatchObject({
      generationConfig: { thinkingConfig: { thinkingLevel: 'low' } },
    });
    expect(() =>
      body(
        'google',
        'alias',
        { thinkingLevel: 'high', thinkingBudget: 1024 },
        level,
      ),
    ).toThrow('Unsupported parameter');
  });

  it('maps Claude adaptive effort separately from bounded manual thinking', () => {
    const adaptive: ModelReasoningConfig = {
      mode: 'anthropic-adaptive',
      options: ['low', 'xhigh'],
    };
    expect(
      body(
        'anthropic',
        'alias',
        { outputEffort: 'xhigh', temperature: 0.5 },
        adaptive,
      ),
    ).toMatchObject({
      thinking: { type: 'adaptive' },
      output_config: { effort: 'xhigh' },
    });
    expect(body('anthropic', 'alias', {}, adaptive)).not.toHaveProperty(
      'thinking',
    );
    expect(body('anthropic', 'alias', {}, adaptive)).not.toHaveProperty(
      'output_config',
    );
    const manual: ModelReasoningConfig = {
      mode: 'anthropic-budget',
      minimum: 1024,
      maximum: 32768,
    };
    expect(
      body(
        'anthropic',
        'alias',
        {
          thinkingBudget: 1024,
          thinkingDisplay: 'omitted',
          maxOutputTokens: 2048,
        },
        manual,
      ),
    ).toMatchObject({
      thinking: { type: 'enabled', budget_tokens: 1024, display: 'omitted' },
    });
    expect(() =>
      body(
        'anthropic',
        'alias',
        { thinkingBudget: 2048, maxOutputTokens: 2048 },
        manual,
      ),
    ).toThrow('smaller');
    expect(() =>
      body('anthropic', 'alias', { thinkingBudget: 0 }, manual),
    ).toThrow();
  });

  it('validates administrator configuration and protocol boundaries', () => {
    expect(parseModelReasoning(null)).toBeNull();
    expect(
      parseModelReasoning({
        mode: 'openai-effort',
        options: ['high', 'low'],
        allowSampling: false,
        tokenParameter: 'auto',
      }),
    ).toMatchObject({ options: ['low', 'high'] });
    for (const invalid of [
      {},
      { mode: 'openai-effort', options: [] },
      { mode: 'gemini-level', options: ['low', 'low'] },
      { mode: 'unsupported', headers: {} },
      { mode: 'gemini-budget', minimum: 0, maximum: 1.2 },
      { mode: 'anthropic-budget', minimum: 0, maximum: 2048 },
      { mode: 'gemini-budget', minimum: 2048, maximum: 1024 },
    ])
      expect(() => parseModelReasoning(invalid)).toThrow();
    expect(() =>
      parseModelReasoning(
        { mode: 'gemini-level', options: ['low'] },
        providerTemplateById('custom-openai'),
      ),
    ).toThrow();
    expect(() =>
      parseModelReasoning(
        { mode: 'anthropic-adaptive', options: ['high'] },
        providerTemplateById('google'),
      ),
    ).toThrow();
  });
  it('assigns a parameter profile to every Provider Manager catalog entry', () => {
    expect(providerCatalog.length).toBeGreaterThan(30);
    expect(
      providerCatalog.every((template) => Boolean(template.parameterProfile)),
    ).toBe(true);
  });

  it('keeps unsupported reasoning sampling controls visible but omits them', () => {
    const template = providerTemplateById('openai')!;
    expect(providerParameterPolicy(template, 'gpt-5-mini').profile).toBe(
      'openai-reasoning',
    );
    expect(
      normalizeProviderParameters(template, 'gpt-5-mini', {
        temperature: 0.5,
      }),
    ).toEqual({});
    expect(
      providerParameterPolicy(template, 'gpt-5-mini').disabledFields,
    ).toEqual(
      expect.arrayContaining([expect.objectContaining({ key: 'temperature' })]),
    );
    expect(
      normalizeProviderParameters(template, 'gpt-5-mini', {
        reasoningEffort: 'low',
        temperature: 0.5,
        topP: 0.9,
      }),
    ).toEqual({ reasoningEffort: 'low' });
    expect(
      body('openai', 'gpt-5-mini', {
        reasoningEffort: 'low',
        verbosity: 'low',
      }),
    ).toMatchObject({
      reasoning_effort: 'low',
      verbosity: 'low',
    });
  });

  it('maps Anthropic thinking and removes mutually exclusive sampling values', () => {
    expect(
      body('anthropic', 'claude-sonnet-4-6', {
        maxOutputTokens: 2048,
        temperature: 0.4,
        thinkingBudget: 1024,
        thinkingDisplay: 'summarized',
        topK: 40,
      }),
    ).toMatchObject({
      max_tokens: 2048,
      thinking: {
        budget_tokens: 1024,
        display: 'summarized',
        type: 'enabled',
      },
    });
    const request = body('anthropic', 'claude-sonnet-4-6', {
      temperature: 0.4,
      thinkingBudget: 1024,
      topK: 40,
    });
    expect(request).not.toHaveProperty('temperature');
    expect(request).not.toHaveProperty('top_k');
    const adaptive = providerParameterPolicy(
      providerTemplateById('anthropic')!,
      'claude-opus-4-8',
    );
    expect(adaptive.fields.map((field) => field.key)).toContain('temperature');
    expect(adaptive.disabledFields).toEqual(
      expect.arrayContaining([expect.objectContaining({ key: 'temperature' })]),
    );
    expect(
      normalizeProviderParameters(
        providerTemplateById('anthropic')!,
        'claude-opus-4-8',
        { temperature: 0.3 },
      ),
    ).not.toHaveProperty('temperature');
  });

  it('maps Gemini sampling, penalties, seed, stops and thinking configuration', () => {
    expect(
      body('google', 'gemini-test', {
        frequencyPenalty: 0.2,
        maxOutputTokens: 2048,
        presencePenalty: 0.1,
        seed: 7,
        stopSequences: ['END'],
        temperature: 0.6,
        thinkingLevel: 'low',
        topK: 32,
        topP: 0.9,
      }),
    ).toMatchObject({
      generationConfig: {
        frequencyPenalty: 0.2,
        maxOutputTokens: 2048,
        presencePenalty: 0.1,
        seed: 7,
        stopSequences: ['END'],
        temperature: 0.6,
        thinkingConfig: { thinkingLevel: 'low' },
        topK: 32,
        topP: 0.9,
      },
    });
  });

  it('routes advanced Provider Manager engines by model family', () => {
    expect(
      providerParameterPolicy(
        providerTemplateById('vertex')!,
        'claude-opus-4-6',
      ).profile,
    ).toBe('anthropic');
    expect(
      providerParameterPolicy(providerTemplateById('vertex')!, 'gemini-3-pro')
        .profile,
    ).toBe('gemini');
    expect(
      providerParameterPolicy(providerTemplateById('bedrock')!, 'gpt-oss-120b')
        .profile,
    ).toBe('openai');
    expect(
      providerParameterPolicy(providerTemplateById('novelai')!, 'kayra')
        .profile,
    ).toBe('novelai');
    expect(
      providerParameterPolicy(
        providerTemplateById('copilot')!,
        'claude-fable-5',
      ).profile,
    ).toBe('anthropic');
  });
});

describe('R3 explicit request settings', () => {
  it('preserves zeroes, stops and explicit output above the default', () => {
    expect(
      body('openai', 'plain-model', {
        maxOutputTokens: 16384,
        temperature: 0,
        topP: 0,
        frequencyPenalty: 0,
        presencePenalty: 0,
        seed: 0,
        stopSequences: ['END'],
      }),
    ).toMatchObject({
      max_tokens: 16384,
      temperature: 0,
      top_p: 0,
      frequency_penalty: 0,
      presence_penalty: 0,
      seed: 0,
      stop: ['END'],
    });
    expect(
      body('google', 'gemini-test', {
        thinkingBudget: 0,
        topK: 0,
        maxOutputTokens: 16384,
      }),
    ).toMatchObject({
      generationConfig: {
        maxOutputTokens: 16384,
        topK: 0,
        thinkingConfig: { thinkingBudget: 0 },
      },
    });
    expect(
      body('anthropic', 'claude-test', {
        maxOutputTokens: 16384,
        outputEffort: 'high',
      }),
    ).toMatchObject({ max_tokens: 16384, output_config: { effort: 'high' } });
  });
  it('explains fields that an OpenAI-compatible transport cannot carry', () => {
    const template = {
      ...providerTemplateById('openai')!,
      parameterProfile: 'routed' as const,
    };
    const policy = providerParameterPolicy(template, 'claude-test');
    expect(policy.disabledFields?.map((f) => f.key)).toEqual(
      expect.arrayContaining([
        'topK',
        'thinkingBudget',
        'thinkingDisplay',
        'outputEffort',
      ]),
    );
    expect(
      normalizeProviderParameters(template, 'claude-test', {
        topK: 40,
        maxOutputTokens: 16384,
      }),
    ).toEqual({ maxOutputTokens: 16384 });
  });
});

it('R3 only accepts actual NovelAI on/off values and dependent Anthropic display', () => {
  expect(() =>
    normalizeProviderParameters(providerTemplateById('novelai')!, 'kayra', {
      thinkingBudget: 1024,
    }),
  ).toThrow();
  expect(body('novelai', 'kayra', { thinkingBudget: 1 })).toHaveProperty(
    'enable_thinking',
    true,
  );
  expect(
    normalizeProviderParameters(
      providerTemplateById('anthropic')!,
      'claude-test',
      { thinkingDisplay: 'summarized' },
    ),
  ).toEqual({});
});
