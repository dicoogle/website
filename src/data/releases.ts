import { marked } from 'marked';
import fallback from './releases.json';

export interface Release {
  tag: string;
  date: string;
  url: string;
  notesHtml: string;
  download: { name: string; url: string } | null;
  /** Total downloads of this release's assets on GitHub; undefined when using the snapshot. */
  downloads?: number;
}

interface RawRelease {
  tag: string;
  date: string;
  url: string;
  body: string | null;
  assets: [string, string][];
  downloads?: number;
}

/**
 * Releases are fetched from GitHub at build time, so a rebuild picks up new
 * versions automatically. If GitHub can't be reached, the bundled snapshot is used.
 */
async function loadRaw(): Promise<RawRelease[]> {
  try {
    const res = await fetch('https://api.github.com/repos/dicoogle/dicoogle/releases?per_page=100', {
      headers: {
        Accept: 'application/vnd.github+json',
        ...(process.env.GITHUB_TOKEN ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {}),
      },
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) throw new Error(`GitHub API ${res.status}`);
    const data = (await res.json()) as any[];
    const list = data
      .filter((r) => !r.draft && !r.prerelease)
      .map((r) => ({
        tag: r.tag_name,
        date: r.published_at,
        url: r.html_url,
        body: r.body,
        assets: r.assets.map((a: any) => [a.name, a.browser_download_url]),
        downloads: r.assets.reduce((n: number, a: any) => n + (a.download_count ?? 0), 0),
      }));
    if (list.length) return list;
    throw new Error('no releases');
  } catch (e) {
    console.warn(`[releases] using bundled snapshot (${(e as Error).message})`);
    return fallback as RawRelease[];
  }
}

let cache: Promise<Release[]> | undefined;

export function getReleases(): Promise<Release[]> {
  cache ??= loadRaw().then((list) =>
    list.map((r) => {
      const zip = r.assets.find(([name]) => name.endsWith('.zip')) ?? r.assets[0];
      return {
        tag: r.tag,
        date: r.date,
        url: r.url,
        notesHtml: marked.parse(r.body ?? '', { async: false }) as string,
        download: zip ? { name: zip[0], url: zip[1] } : null,
        downloads: r.downloads,
      };
    }),
  );
  return cache;
}

export const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
