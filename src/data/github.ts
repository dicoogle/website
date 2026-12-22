import { getReleases } from './releases';

const REPO = 'dicoogle/dicoogle';

/** Values used when GitHub can't be reached during the build (snapshot of 2026-12-22). */
const FALLBACK = { stars: 540, forks: 150, contributors: 18, downloads: 11692 };

export interface RepoStats {
  stars: number;
  forks: number;
  contributors: number;
  /** Total downloads of release assets on GitHub (not counting other channels). */
  downloads: number;
}

export async function ghFetch(path: string): Promise<Response> {
  const res = await fetch(`https://api.github.com/${path}`, {
    headers: {
      Accept: 'application/vnd.github+json',
      ...(process.env.GITHUB_TOKEN ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {}),
    },
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) throw new Error(`GitHub API ${res.status} for ${path}`);
  return res;
}

let cache: Promise<RepoStats> | undefined;

export function getRepoStats(): Promise<RepoStats> {
  cache ??= (async () => {
    const stats = { ...FALLBACK };
    try {
      const repo = (await (await ghFetch(`repos/${REPO}`)).json()) as any;
      stats.stars = repo.stargazers_count;
      stats.forks = repo.forks_count;
    } catch (e) {
      console.warn(`[github] repo stats: using snapshot (${(e as Error).message})`);
    }
    try {
      const contributors = (await (await ghFetch(`repos/${REPO}/contributors?per_page=100`)).json()) as any[];
      if (contributors.length) stats.contributors = contributors.length;
    } catch (e) {
      console.warn(`[github] contributors: using snapshot (${(e as Error).message})`);
    }
    const downloads = (await getReleases()).reduce((sum, r) => sum + (r.downloads ?? 0), 0);
    if (downloads > 0) stats.downloads = downloads;
    return stats;
  })();
  return cache;
}

/** 11692 -> "11.6k+", 540 -> "540+", 18 -> "18". Rounds down so the figure never overstates. */
export function compact(n: number): string {
  if (n >= 1000) return `${Math.floor(n / 100) / 10}k+`.replace('.0k', 'k');
  if (n >= 100) return `${Math.floor(n / 10) * 10}+`;
  return String(n);
}
