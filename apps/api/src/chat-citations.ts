export type CitationSource = {
  url: string;
  title: string;
  provider: 'openai' | 'anthropic' | 'gemini';
};
export type Citations = {
  sources: CitationSource[];
  truncated: boolean;
};
export const emptyCitations = (): Citations => ({
  sources: [],
  truncated: false,
});
const record = (v: unknown): Record<string, unknown> | undefined =>
  v !== null && typeof v === 'object' && !Array.isArray(v)
    ? (v as Record<string, unknown>)
    : undefined;
export function mergeCitations(
  previous: Citations,
  incoming: Citations,
): Citations {
  const result = {
    sources: [...previous.sources],
    truncated: previous.truncated || incoming.truncated,
  };
  const seen = new Set(result.sources.map((s) => s.url));
  for (const source of incoming.sources) {
    if (seen.has(source.url)) continue;
    if (
      result.sources.length >= 24 ||
      Buffer.byteLength(
        JSON.stringify({ ...result, sources: [...result.sources, source] }),
        'utf8',
      ) >
        16 * 1024
    ) {
      result.truncated = true;
      continue;
    }
    result.sources.push(source);
    seen.add(source.url);
  }
  return result;
}
export function providerCitations(
  protocol: CitationSource['provider'],
  document: unknown,
): Citations {
  const root = record(document);
  if (!root) return emptyCitations();
  let items: unknown[] = [];
  if (protocol === 'openai') {
    const first = record(
        Array.isArray(root.choices) ? root.choices[0] : undefined,
      ),
      delta = record(first?.delta);
    if (Array.isArray(delta?.annotations))
      items = delta.annotations.map((a) =>
        record(a)?.type === 'url_citation' ? record(a)?.url_citation : null,
      );
  } else if (protocol === 'anthropic') {
    const delta = record(root.delta),
      block = record(root.content_block);
    if (
      root.type === 'content_block_delta' &&
      delta?.type === 'citations_delta'
    )
      items = [delta.citation];
    if (
      root.type === 'content_block_start' &&
      block?.type === 'text' &&
      Array.isArray(block.citations)
    )
      items = block.citations;
    items = items.filter(
      (a) => record(a)?.type === 'web_search_result_location',
    );
  } else {
    const first = record(
        Array.isArray(root.candidates) ? root.candidates[0] : undefined,
      ),
      grounding = record(first?.groundingMetadata);
    if (Array.isArray(grounding?.groundingChunks))
      items = grounding.groundingChunks.map((c) => record(record(c)?.web));
  }
  let result: Citations = { sources: [], truncated: items.length > 256 };
  for (const item of items.slice(0, 256)) {
    const row = record(item),
      raw = protocol === 'gemini' ? row?.uri : row?.url;
    if (
      typeof raw !== 'string' ||
      raw.length > 2048 ||
      /[\p{Cc}\p{Cf}]/u.test(raw)
    )
      continue;
    try {
      const url = new URL(raw);
      if (
        !['https:', 'http:'].includes(url.protocol) ||
        url.username ||
        url.password ||
        url.href.length > 2048
      )
        continue;
      const title =
        typeof row?.title === 'string'
          ? Array.from(row.title.replace(/[\p{Cc}\p{Cf}]/gu, ' ').trim())
              .slice(0, 200)
              .join('')
          : '';
      result = mergeCitations(result, {
        sources: [
          { url: url.href, title: title || url.hostname, provider: protocol },
        ],
        truncated: false,
      });
    } catch {
      /* Malformed optional metadata does not invalidate an answer. */
    }
  }
  return result;
}
