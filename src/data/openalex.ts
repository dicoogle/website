/**
 * Citation counts from OpenAlex (https://openalex.org), fetched at build time.
 * If OpenAlex can't be reached the page simply shows no counts.
 */
const cache = new Map<string, Promise<Map<string, number>>>();

export function normalizeDoi(input: string): string | null {
  const m = input.match(/10\.\d{4,9}\/[^\s"<>]+/i);
  return m ? m[0].toLowerCase() : null;
}

/** Returns a map from lower-case DOI to cited_by_count. */
export function getCitations(dois: string[]): Promise<Map<string, number>> {
  const list = [...new Set(dois.map(normalizeDoi).filter((d): d is string => !!d))].sort();
  const key = list.join('|');
  if (!cache.has(key)) {
    cache.set(
      key,
      (async () => {
        const out = new Map<string, number>();
        // OpenAlex accepts up to 100 OR-ed values per filter.
        for (let i = 0; i < list.length; i += 50) {
          const chunk = list.slice(i, i + 50);
          try {
            const res = await fetch(
              `https://api.openalex.org/works?filter=doi:${chunk.join('|')}&select=doi,cited_by_count&per_page=100`,
              { signal: AbortSignal.timeout(10_000) },
            );
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            const json = (await res.json()) as { results: { doi: string; cited_by_count: number }[] };
            for (const w of json.results) {
              const d = normalizeDoi(w.doi ?? '');
              if (d) out.set(d, w.cited_by_count);
            }
          } catch (e) {
            console.warn(`[openalex] citation counts unavailable (${(e as Error).message})`);
          }
        }
        return out;
      })(),
    );
  }
  return cache.get(key)!;
}
