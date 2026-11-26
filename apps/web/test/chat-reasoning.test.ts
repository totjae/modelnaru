import { describe, expect, it } from 'vitest';
import {
  customReasoningField,
  customReasoningModes,
  defaultReasoningFields,
  reasoningSteps,
  reasoningValueLabel,
  withDefaultReasoning,
} from '../app/chat-reasoning';

describe('chat reasoning controls', () => {
  it('uses actual transport ahead of model-family hints for custom controls', () => {
    expect(
      customReasoningModes({
        reasoningProtocol: 'openai',
        parameterPolicy: { profile: 'anthropic', fields: [] },
      }),
    ).toEqual(['openai-effort']);
    expect(customReasoningModes({ reasoningProtocol: 'gemini' })).toEqual([
      'gemini-level',
      'gemini-budget',
    ]);
    expect(customReasoningModes({ reasoningProtocol: 'novelai' })).toEqual([
      'novelai-toggle',
    ]);
  });
  it('excludes disabled defaults while keeping custom reasoning independently available', () => {
    const model = {
      parameterPolicy: {
        profile: 'openai',
        fields: [
          { key: 'reasoningEffort', type: 'select' as const, options: ['low'] },
        ],
        disabledFields: [{ key: 'reasoningEffort', reason: 'unsupported' }],
      },
    };
    expect(defaultReasoningFields(model)).toEqual([]);
    expect(
      customReasoningField(customReasoningModes(model)[0]!).options,
    ).toContain('high');
  });
  it('uses bounded discrete gauge steps and handles token values between presets', () => {
    expect(
      reasoningSteps({
        key: 'thinkingBudget',
        type: 'integer',
        minimum: 1250,
        maximum: 5000,
      }),
    ).toEqual([1250, 2048, 4096, 5000]);
    expect(reasoningSteps(customReasoningField('novelai-toggle'))).toEqual([
      0, 1,
    ]);
    expect(reasoningValueLabel(undefined)).toBe('자동');
    expect(reasoningValueLabel('none')).toBe('끄기');
    expect(reasoningValueLabel(1250)).toBe('1,250 토큰');
  });
  it('changes only reasoning in a copied default configuration and supports restoring automatic', () => {
    const saved = {
      temperature: 0.2,
      maxOutputTokens: 8000,
      thinkingBudget: 1024,
      thinkingDisplay: 'summarized',
    };
    expect(withDefaultReasoning(saved, 'outputEffort', 'high')).toEqual({
      temperature: 0.2,
      maxOutputTokens: 8000,
      outputEffort: 'high',
    });
    expect(saved.thinkingBudget).toBe(1024);
    expect(withDefaultReasoning(saved, 'thinkingBudget', undefined)).toEqual({
      temperature: 0.2,
      maxOutputTokens: 8000,
    });
  });
});
