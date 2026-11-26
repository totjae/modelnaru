'use client';
export interface CitationData {
  sources: { url: string; title: string; provider: string }[];
  truncated: boolean;
}
export function readCitations(value: unknown): CitationData {
  if (!value || typeof value !== 'object')
    return { sources: [], truncated: false };
  const data = value as Record<string, unknown>;
  const sources: CitationData['sources'] = [];
  for (const entry of (Array.isArray(data.sources) ? data.sources : []).slice(
    0,
    24,
  )) {
    if (!entry || typeof entry !== 'object') continue;
    const row = entry as Record<string, unknown>;
    if (
      typeof row.url !== 'string' ||
      typeof row.title !== 'string' ||
      typeof row.provider !== 'string' ||
      row.url.length > 2048 ||
      /[\p{Cc}\p{Cf}]/u.test(row.url)
    )
      continue;
    try {
      const url = new URL(row.url);
      if (
        ['http:', 'https:'].includes(url.protocol) &&
        !url.username &&
        !url.password
      )
        sources.push({
          url: url.href,
          title: row.title.slice(0, 400),
          provider: row.provider,
        });
    } catch {
      /* Ignore unsafe optional metadata. */
    }
  }
  return { sources, truncated: data.truncated === true };
}
export function ChatCitations({
  value,
  empty = false,
}: {
  value?: CitationData | undefined;
  empty?: boolean;
}) {
  const data = readCitations(value);
  if (!data.sources.length && !data.truncated)
    return empty ? (
      <small className="citation-empty">출처 정보 없음</small>
    ) : null;
  return (
    <section className="chat-citations" aria-label="답변 출처">
      <strong>출처</strong>
      <ol>
        {data.sources.map((source, i) => (
          <li key={`${source.url}-${i}`}>
            <a
              href={source.url}
              target="_blank"
              rel="noopener noreferrer"
              referrerPolicy="no-referrer"
            >
              <span>{source.title}</span>
              <small>{new URL(source.url).hostname}</small>
            </a>
          </li>
        ))}
      </ol>
      {data.truncated && (
        <small>출처 일부는 저장 한도를 초과하여 생략되었습니다.</small>
      )}
    </section>
  );
}
