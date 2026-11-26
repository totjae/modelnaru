import { describe, expect, it } from 'vitest';
import { contextBudget, estimateInput } from '../src/context-budget.js';

describe('N08 model context budget', () => {
  it('uses fallback window, output reservation and safety margin together', () => {
    expect(
      contextBudget({ contextWindow: null, maxOutputTokens: null }, 100_000),
    ).toEqual({
      window: 16_384,
      output: 8_192,
      input: 6_553,
    });
    expect(
      contextBudget(
        { contextWindow: 8_000, maxOutputTokens: 2_000 },
        6_000,
        2_000,
      ),
    ).toEqual({
      window: 6_000,
      output: 2_000,
      input: 2_976,
    });
  });
  it('preserves explicit output while retaining defaults and rejecting model overflow', () => {
    const runtime = { contextWindow: 100_000, maxOutputTokens: 32_768 };
    expect(contextBudget(runtime, 100_000, 16_384).output).toBe(16_384);
    expect(() => contextBudget(runtime, 100_000, 32_769)).toThrow(
      'Maximum output',
    );
    expect(
      contextBudget({ ...runtime, maxOutputTokens: null }, 100_000, 16_384)
        .output,
    ).toBe(16_384);
    expect(contextBudget(runtime, 100_000, 1_024).output).toBe(1_024);
    expect(
      contextBudget({ ...runtime, maxOutputTokens: 4_096 }, 100_000).output,
    ).toBe(4_096);
  });
  it('uses the conversation reservation even when model costs are null or different', () => {
    expect(
      contextBudget(
        { contextWindow: 16_000, maxOutputTokens: null },
        16_000,
        64,
        1,
      ).input,
    ).toBe(10_240);
    expect(
      contextBudget(
        {
          contextWindow: 16_000,
          maxOutputTokens: null,
          imageTokenEstimate: 9_999,
        },
        16_000,
        64,
        2,
        2048,
      ).input,
    ).toBe(10_240);
    const runtime = { contextWindow: 16000, maxOutputTokens: null };
    expect(contextBudget(runtime, 16000, 64, 0, 2147483647).input).toBe(14336);
    expect(contextBudget(runtime, 16000, 64, 2, 8192).input).toBeLessThan(0);
    for (const value of [null, 0, 1023, 1024.5, 2147483648, NaN])
      expect(() =>
        contextBudget(runtime, 16000, 64, 1, value as number),
      ).toThrow('Invalid conversation');
  });
  it('counts role/system framing, UTF-8 and JSON escapes before sending', () => {
    const plain = estimateInput('', [{ role: 'user', content: 'a' }]);
    expect(estimateInput('', [{ role: 'user', content: '한' }])).toBe(
      plain + 2,
    );
    expect(estimateInput('', [{ role: 'user', content: '\u0001' }])).toBe(
      plain + 5,
    );
    expect(estimateInput('x', [{ role: 'user', content: 'a' }])).toBe(
      plain + 1,
    );
  });
});
