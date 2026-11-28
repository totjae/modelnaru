import { describe, expect, it } from 'vitest';

import {
  defaultChatParameterValues,
  parameterValuesFromRequest,
  providerParameterRequest,
} from '../app/provider-parameter-fields';

describe('provider parameter request', () => {
  it('round-trips the output transport as a string and omits it for unsupported models', () => {
    const values = parameterValuesFromRequest({
      outputTokenParameter: 'max_completion_tokens',
      maxOutputTokens: 8192,
    });
    expect(providerParameterRequest(values)).toEqual({
      outputTokenParameter: 'max_completion_tokens',
      maxOutputTokens: 8192,
    });
    expect(
      providerParameterRequest(values, {
        profile: 'gemini',
        fields: [{ key: 'maxOutputTokens', type: 'integer' }],
      }),
    ).toEqual({ maxOutputTokens: 8192 });
  });
  it('keeps explicit none and zero distinct from unset model reasoning defaults', () => {
    const effort = {
      profile: 'openai-reasoning',
      fields: [
        {
          key: 'reasoningEffort',
          type: 'select' as const,
          options: ['none', 'low'],
        },
      ],
    };
    expect(
      providerParameterRequest(
        parameterValuesFromRequest({ reasoningEffort: 'none' }),
        effort,
      ),
    ).toEqual({ reasoningEffort: 'none' });
    expect(providerParameterRequest({}, effort)).toEqual({});
    const budget = {
      profile: 'gemini',
      fields: [
        {
          key: 'thinkingBudget',
          type: 'integer' as const,
          minimum: 0,
          maximum: 32768,
        },
      ],
    };
    expect(
      providerParameterRequest(
        parameterValuesFromRequest({ thinkingBudget: 0 }),
        budget,
      ),
    ).toEqual({ thinkingBudget: 0 });
    expect(providerParameterRequest({}, budget)).toEqual({});
  });
  it('restores persisted numbers and string lists into form values', () => {
    expect(
      parameterValuesFromRequest({
        stopSequences: ['END', 'STOP'],
        temperature: 0.4,
        verbosity: 'high',
      }),
    ).toEqual({
      stopSequences: 'END\nSTOP',
      temperature: '0.4',
      verbosity: 'high',
    });
  });

  it('leaves normal chat parameters unset for Provider defaults (N01)', () => {
    expect(defaultChatParameterValues).toEqual({});
    expect(providerParameterRequest(defaultChatParameterValues)).toEqual({});
  });

  it('omits values that are not supported by the selected model policy', () => {
    expect(
      providerParameterRequest(
        { reasoningEffort: 'low', temperature: '0.5', verbosity: 'low' },
        {
          fields: [
            {
              key: 'reasoningEffort',
              options: ['low'],
              type: 'select',
            },
            { key: 'verbosity', options: ['low'], type: 'select' },
          ],
          profile: 'openai-reasoning',
        },
      ),
    ).toEqual({ reasoningEffort: 'low', verbosity: 'low' });
  });

  it('converts numeric and newline-delimited inputs to API values', () => {
    expect(
      providerParameterRequest({
        stopSequences: 'END\nSTOP',
        temperature: '0.7',
      }),
    ).toEqual({ stopSequences: ['END', 'STOP'], temperature: 0.7 });
  });

  it('keeps disabled parameters visible in policy but omits their values', () => {
    expect(
      providerParameterRequest(
        { temperature: '0.7', topP: '0.9' },
        {
          disabledFields: [{ key: 'temperature', reason: 'thinking conflict' }],
          fields: [
            { key: 'temperature', type: 'number' },
            { key: 'topP', type: 'number' },
          ],
          profile: 'anthropic',
        },
      ),
    ).toEqual({ topP: 0.9 });
  });
});

it('R3 omits dependent thinking controls and incompatible sampling consistently', () => {
  const policy = {
    profile: 'anthropic',
    fields: [
      { key: 'thinkingDisplay', type: 'select' as const },
      { key: 'thinkingBudget', type: 'integer' as const },
      { key: 'temperature', type: 'number' as const },
    ],
  };
  expect(
    providerParameterRequest(
      { thinkingDisplay: 'summarized', temperature: '0' },
      policy,
    ),
  ).toEqual({ temperature: 0 });
  expect(
    providerParameterRequest(
      {
        thinkingDisplay: 'summarized',
        thinkingBudget: '1024',
        temperature: '0',
      },
      policy,
    ),
  ).toEqual({ thinkingDisplay: 'summarized', thinkingBudget: 1024 });
});
