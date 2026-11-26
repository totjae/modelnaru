import { describe, expect, it } from 'vitest';
import {
  exportFilename,
  parseExport,
  serializeExport,
  type ExportDocument,
} from '../src/chat-export.js';
describe('conversation export format', () => {
  it('validates options and creates portable filenames without header/path controls', () => {
    expect(parseExport({})).toEqual({
      format: 'markdown',
      includeSystemPrompt: false,
    });
    expect(
      parseExport({ format: 'json', includeSystemPrompt: 'true' }),
    ).toEqual({ format: 'json', includeSystemPrompt: true });
    for (const input of [
      { format: ['json'] },
      { format: 'zip' },
      { includeSystemPrompt: true },
      { extra: 'x' },
    ])
      expect(() => parseExport(input)).toThrow();
    expect(
      exportFilename('한글/..\\bad\r\n:*?', 'json', new Date('2026-11-27')),
    ).toBe('modelnaru-2026-11-27-한글..bad.json');
    expect(exportFilename(' ', 'markdown')).toMatch(/-conversation.md$/);
    expect(exportFilename('😀'.repeat(90), 'json').length).toBeLessThan(210);
  });
  it('preserves JSON content and isolates unfinished code fences in Markdown', () => {
    const doc: ExportDocument = {
      format: 'modelnaru.conversation',
      version: 1,
      exportedAt: '2026-11-27T00:00:00Z',
      conversation: {
        title: '한글\n# title',
        createdAt: new Date(0),
        updatedAt: new Date(0),
      },
      messages: [
        {
          role: 'user',
          status: 'completed',
          content: '```js\nconst a = 1;\n\n끝',
          createdAt: new Date(0),
          completedAt: new Date(0),
          model: null,
          usage: { inputTokens: null, outputTokens: null },
          attachments: [],
        },
        {
          role: 'assistant',
          status: 'cancelled',
          content: 'next',
          createdAt: new Date(0),
          completedAt: new Date(0),
          model: { provider: 'openai', id: 'fixture' },
          usage: { inputTokens: 1, outputTokens: 2 },
          attachments: [],
        },
      ],
    };
    expect(JSON.parse(serializeExport(doc, 'json')).messages[0].content).toBe(
      doc.messages[0]!.content,
    );
    const md = serializeExport(doc, 'markdown');
    expect(md).toContain('> ```js\n> const a = 1;\n> \n> 끝\n\n## 2. AI');
    expect(md).not.toContain('시스템 프롬프트');
    doc.conversation.systemPrompt = 'private';
    expect(serializeExport(doc, 'markdown')).toContain(
      '## 시스템 프롬프트\n\n> private',
    );
    doc.messages[0]!.content = 'x'.repeat(17 * 1024 * 1024);
    expect(() => serializeExport(doc, 'json')).toThrow();
  });
});
