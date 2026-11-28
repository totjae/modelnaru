import { describe, expect, it } from 'vitest';
import {
  clearToolDrafts,
  hasToolDraft,
  type ToolMemory,
} from '../app/composer-tools';
describe('composer draft isolation', () => {
  it('blocks only the conversation with unapplied values', () => {
    const memory: ToolMemory = new Map([
      ['a:reasoning:m1', { value: 'high', dirty: true, revision: '1' }],
      ['ab:template', { value: 't1', dirty: false, revision: '2' }],
    ]);
    expect(hasToolDraft(memory, 'a')).toBe(true);
    expect(hasToolDraft(memory, 'ab')).toBe(false);
    clearToolDrafts(memory, 'a');
    expect(memory.has('ab:template')).toBe(true);
    expect(hasToolDraft(memory, 'a')).toBe(false);
  });
});
