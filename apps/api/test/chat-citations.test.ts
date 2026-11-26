import { describe, expect, it } from 'vitest';
import {
  emptyCitations,
  mergeCitations,
  providerCitations,
} from '../src/chat-citations.js';
import { normalizeProviderStreamEvent } from '../src/chat-streaming.js';
const openai = (urls: string[]) => ({
  choices: [
    {
      delta: {
        annotations: urls.map((url) => ({
          type: 'url_citation',
          url_citation: { url, title: '한글 😀', start_index: 5, end_index: 9 },
        })),
      },
    },
  ],
});
describe('structured citations', () => {
  it('accepts only structured protocol fields without inventing offsets or body URLs', () => {
    for (const [protocol, document] of [
      ['openai', openai(['https://example.test/a'])],
      [
        'anthropic',
        {
          type: 'content_block_delta',
          delta: {
            type: 'citations_delta',
            citation: {
              type: 'web_search_result_location',
              url: 'https://example.test/a',
              title: '한글 😀',
              encrypted_index: 'secret',
              cited_text: 'private',
            },
          },
        },
      ],
      [
        'gemini',
        {
          candidates: [
            {
              groundingMetadata: {
                groundingChunks: [
                  { web: { uri: 'https://example.test/a', title: '한글 😀' } },
                ],
                groundingSupports: [
                  {
                    segment: { startIndex: 9, endIndex: 12, text: '한글' },
                    groundingChunkIndices: [0],
                  },
                ],
              },
            },
          ],
        },
      ],
    ] as const) {
      const result = providerCitations(protocol, document);
      expect(result).toEqual({
        sources: [
          {
            url: 'https://example.test/a',
            title: '한글 😀',
            provider: protocol,
          },
        ],
        truncated: false,
      });
      expect(normalizeProviderStreamEvent(protocol, document)).toContainEqual({
        type: 'citations',
        citations: result,
      });
    }
    expect(
      providerCitations('openai', {
        choices: [{ delta: { content: 'https://example.test' } }],
      }),
    ).toEqual(emptyCitations());
    expect(
      providerCitations('anthropic', {
        type: 'content_block_start',
        content_block: {
          type: 'text',
          citations: [
            {
              type: 'web_search_result_location',
              url: 'https://example.test/a',
            },
          ],
        },
      }).sources[0]?.title,
    ).toBe('example.test');
    expect(
      providerCitations('gemini', {
        candidates: [
          {
            groundingMetadata: {
              searchEntryPoint: { renderedContent: '<script>bad</script>' },
            },
          },
        ],
      }),
    ).toEqual(emptyCitations());
  });
  it('rejects dangerous URLs, deduplicates and caps count and UTF8 bytes without rejecting text', () => {
    expect(
      providerCitations(
        'openai',
        openai([
          'javascript:alert(1)',
          'data:text/html,bad',
          'file:///etc/passwd',
          '//example.test',
          'https://a:b@example.test',
          'https://example.test/\n',
          'x'.repeat(3000),
        ]),
      ),
    ).toEqual(emptyCitations());
    const first = providerCitations(
      'openai',
      openai(['https://example.test/a', 'https://example.test/a']),
    );
    expect(mergeCitations(first, first)).toEqual(first);
    const many = providerCitations(
      'openai',
      openai(
        Array.from({ length: 300 }, (_, i) => `https://example.test/${i}`),
      ),
    );
    expect(many.sources).toHaveLength(24);
    expect(many.truncated).toBe(true);
    const large = providerCitations(
      'openai',
      openai(
        Array.from(
          { length: 24 },
          (_, i) => `https://example.test/${i}/${'x'.repeat(1900)}`,
        ),
      ),
    );
    expect(Buffer.byteLength(JSON.stringify(large))).toBeLessThanOrEqual(16384);
    expect(large.truncated).toBe(true);
    expect(
      providerCitations('openai', {
        choices: [
          {
            delta: {
              annotations: [
                null,
                { type: 'url_citation', url_citation: { url: 12 } },
              ],
            },
          },
        ],
      }),
    ).toEqual(emptyCitations());
  });
});
