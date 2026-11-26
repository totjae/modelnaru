import { describe, expect, it } from 'vitest';
import {
  decodeSearchCursor,
  encodeSearchCursor,
  parseSearch,
  searchFingerprint,
} from '../src/chat-search.js';

function invalid(run: () => unknown) {
  let caught: unknown;
  try {
    run();
  } catch (error) {
    caught = error;
  }
  expect(caught).toMatchObject({
    status: 400,
    response: { error: { code: 'CHAT_INPUT_INVALID' } },
  });
}

describe('R4 search validation and keyset', () => {
  it('validates literal Unicode searches and bounded inputs', () => {
    expect(parseSearch({ query: '  한글%_\\ GPT  ' })).toEqual({
      query: '한글%_\\ GPT',
      limit: 20,
    });
    expect(parseSearch({ query: 'e\u0301', limit: '50' }).query).toBe('é');
    for (const query of [
      { query: '' },
      { query: ' '.repeat(2) },
      { query: 'x'.repeat(201) },
      { query: '\0' },
      { query: ['x'] },
      { query: 'x', limit: '0' },
      { query: 'x', limit: '51' },
      { query: 'x', limit: ['20'] },
      { query: 'x', cursor: 123 },
      { query: 'x', scope: 'all' },
    ])
      invalid(() => parseSearch(query));
  });
  it('preserves microseconds and binds cursors to the owner and query', () => {
    const id = '00000000-0000-4000-8000-000000000001',
      time = '2026-11-26T00:00:00.123456Z';
    const fingerprint = searchFingerprint('user:one', '한글'),
      cursor = encodeSearchCursor(fingerprint, time, id);
    expect(decodeSearchCursor(cursor, fingerprint)).toEqual({ time, id });
    for (const other of [
      searchFingerprint('user:two', '한글'),
      searchFingerprint('user:one', 'English'),
    ])
      invalid(() => decodeSearchCursor(cursor, other));
    for (const malformed of [
      '?',
      'a'.repeat(1025),
      Buffer.from('null').toString('base64url'),
      encodeSearchCursor(fingerprint, 'bad', id),
      encodeSearchCursor(fingerprint, '2026-02-30T00:00:00.000000Z', id),
    ])
      invalid(() => decodeSearchCursor(malformed, fingerprint));
  });
});
