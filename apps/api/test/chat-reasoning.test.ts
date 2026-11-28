import { describe, expect, it } from 'vitest';
import {
  applyChatReasoning,
  parseChatReasoning,
  type ChatReasoning,
} from '../src/chat-reasoning.js';
import { providerTemplateById } from '../src/provider-catalog.js';
import { buildProviderStreamRequest } from '../src/chat-streaming.js';
import type { ChatProviderRuntime } from '../src/chat-provider.service.js';

function runtime(id = 'custom-openai'): ChatProviderRuntime {
  return {
    template: providerTemplateById(id)!,
    apiKey: 'fixture',
    baseUrl: 'https://example.invalid',
    modelId: 'unknown-alias',
    providerModelId: 'fixture',
    supportsImageInput: false,
    supportsWebSearch: false,
    contextWindow: 16384,
    maxOutputTokens: 8192,
    reasoningConfig: { mode: 'unsupported' },
  };
}
function body(id: string, reasoning: ChatReasoning) {
  const original = runtime(id);
  const saved = { maxOutputTokens: 4096, temperature: 0.6, topP: 0.9 };
  const prepared = applyChatReasoning(original, saved, reasoning);
  const request = buildProviderStreamRequest({
    ...prepared.runtime,
    parameters: prepared.parameters,
    messages: [{ role: 'user', content: 'fixture' }],
    systemPrompt: '',
  });
  expect(original.reasoningConfig).toEqual({ mode: 'unsupported' });
  expect(saved).toEqual({ maxOutputTokens: 4096, temperature: 0.6, topP: 0.9 });
  return JSON.parse(request.init.body as string) as Record<string, unknown>;
}
describe('user reasoning overrides', () => {
  it('sends direct effort strings instead of the gauge while preserving strict defaults', () => {
    for (const effortOverride of [
      'max',
      'ultra',
      'min',
      'Vendor_Level-2',
      'a'.repeat(64),
    ]) {
      expect(
        body('custom-openai', {
          mode: 'openai-effort',
          value: 'low',
          effortOverride,
        }),
      ).toHaveProperty('reasoning_effort', effortOverride);
      expect(
        body('google', { mode: 'gemini-level', value: 'low', effortOverride }),
      ).toHaveProperty(
        'generationConfig.thinkingConfig.thinkingLevel',
        effortOverride,
      );
      expect(
        body('anthropic', {
          mode: 'anthropic-adaptive',
          value: 'low',
          effortOverride,
        }),
      ).toHaveProperty('output_config.effort', effortOverride);
    }
    for (const effortOverride of [
      '',
      ' ',
      'high low',
      'ultra\n',
      'a'.repeat(65),
      '1high',
      '{}',
      123,
      null,
    ]) {
      expect(
        parseChatReasoning({
          mode: 'openai-effort',
          value: 'high',
          effortOverride,
        }),
      ).toBeUndefined();
    }
    for (const mode of [
      'gemini-budget',
      'anthropic-budget',
      'novelai-toggle',
    ]) {
      expect(
        parseChatReasoning({ mode, value: 1024, effortOverride: 'ultra' }),
      ).toBeUndefined();
    }
    expect(
      parseChatReasoning({ mode: 'openai-effort', value: 'ultra' }),
    ).toBeUndefined();
  });
  it('leaves the default model policy and saved parameters untouched', () => {
    const original = runtime(),
      parameters = { temperature: 0.3 };
    const value = applyChatReasoning(original, parameters);
    expect(value.runtime).toBe(original);
    expect(value.parameters).toBe(parameters);
  });
  it('validates shape, finite integer budgets, enum and transport options', () => {
    for (const value of [
      null,
      [],
      {},
      { mode: 'other', value: 'high' },
      { mode: 'openai-effort', value: 'invalid' },
      { mode: 'openai-effort', value: 'high', url: 'https://example.invalid' },
      { mode: 'gemini-level', value: 'high', tokenParameter: 'auto' },
      { mode: 'gemini-budget', value: 1.5 },
      { mode: 'gemini-budget', value: NaN },
      { mode: 'anthropic-budget', value: 1023 },
      { mode: 'gemini-budget', value: 131073 },
      { mode: 'novelai-toggle', value: 2 },
    ])
      expect(parseChatReasoning(value)).toBeUndefined();
    expect(
      parseChatReasoning({ mode: 'openai-effort', value: 'none' }),
    ).toEqual({ mode: 'openai-effort', value: 'none', tokenParameter: 'auto' });
    expect(parseChatReasoning({ mode: 'gemini-budget', value: 0 })).toEqual({
      mode: 'gemini-budget',
      value: 0,
    });
  });
  it('rejects mismatched protocols even for an allowed model', () => {
    expect(() =>
      applyChatReasoning(
        runtime(),
        {},
        { mode: 'anthropic-adaptive', value: 'high' },
      ),
    ).toThrow();
    expect(() =>
      applyChatReasoning(
        runtime('google'),
        {},
        { mode: 'openai-effort', value: 'high' },
      ),
    ).toThrow();
  });
  it('sends custom OpenAI effort without administrator opt-in and omits conflicting sampling', () => {
    const value = body('custom-openai', {
      mode: 'openai-effort',
      value: 'xhigh',
      tokenParameter: 'max_completion_tokens',
    });
    expect(value).toMatchObject({
      reasoning_effort: 'xhigh',
      max_completion_tokens: 4096,
    });
    expect(value).not.toHaveProperty('max_tokens');
    expect(value).not.toHaveProperty('temperature');
    expect(value).not.toHaveProperty('top_p');
    expect(
      body('custom-openai', {
        mode: 'openai-effort',
        value: 'none',
        tokenParameter: 'max_tokens',
      }),
    ).toMatchObject({ reasoning_effort: 'none', max_tokens: 4096 });
  });
  it('maps native Gemini levels and zero budget without confusing the two', () => {
    expect(
      body('google', { mode: 'gemini-level', value: 'high' }),
    ).toHaveProperty('generationConfig.thinkingConfig', {
      thinkingLevel: 'high',
    });
    expect(body('google', { mode: 'gemini-budget', value: 0 })).toHaveProperty(
      'generationConfig.thinkingConfig',
      { thinkingBudget: 0 },
    );
  });
  it('maps native Claude adaptive and manual thinking and rejects excessive budgets', () => {
    expect(
      body('anthropic', { mode: 'anthropic-adaptive', value: 'high' }),
    ).toMatchObject({
      thinking: { type: 'adaptive' },
      output_config: { effort: 'high' },
    });
    expect(
      body('anthropic', { mode: 'anthropic-budget', value: 1024 }),
    ).toMatchObject({ thinking: { type: 'enabled', budget_tokens: 1024 } });
    expect(() =>
      body('anthropic', { mode: 'anthropic-budget', value: 4096 }),
    ).toThrow();
  });
  it('keeps NovelAI custom thinking as a boolean rather than a token budget', () => {
    const value = body('novelai', { mode: 'novelai-toggle', value: 1 });
    expect(value).not.toHaveProperty('reasoning_effort');
    expect(value).toHaveProperty('enable_thinking', true);
  });
});
