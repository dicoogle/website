import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/**
 * Publications shown on /references — one YAML file per article in src/content/references/.
 * The build fails with a clear message if a file is missing a required field.
 */
const references = defineCollection({
  loader: glob({ pattern: '**/*.{yaml,yml}', base: './src/content/references' }),
  schema: z.object({
    title: z.string(),
    authors: z.array(z.string()).min(1),
    venue: z.string(),
    year: z.number().int().min(1990).max(2100),
    category: z.enum(['journal', 'conference', 'magazine']),
    link: z.url().optional(),
    bibtex: z.string().optional(),
    endnote: z.string().optional(),
  }),
});

/**
 * Entries shown on /community — one YAML file each in src/content/community/.
 *  - highlight: notable third-party adoption (companies, competitions, standards events)
 *  - project:   funded research and innovation projects that used Dicoogle
 *  - paper:     research by other groups that used or evaluated Dicoogle
 *  - plugin:    plugins and tools built for Dicoogle, by the team or the community
 */
const community = defineCollection({
  loader: glob({ pattern: '**/*.{yaml,yml}', base: './src/content/community' }),
  schema: z.object({
    kind: z.enum(['highlight', 'project', 'paper', 'plugin']),
    title: z.string(),
    /** Who did it: company, institution or GitHub owner. */
    org: z.string(),
    country: z.string().optional(),
    /** Optional for projects (use `period` instead when the dates are known). */
    year: z.number().int().min(1990).max(2100).optional(),
    period: z.string().optional(),
    /** For projects: programme and grant numbers. */
    funding: z.string().optional(),
    summary: z.string(),
    link: z.url(),
    /** For papers: shown as the venue line and used to fetch citation counts. */
    venue: z.string().optional(),
    doi: z.string().optional(),
    /** For papers: did they build on Dicoogle, or compare it with other systems? */
    usage: z.enum(['used', 'evaluated']).optional(),
    /** For plugins: maintained by the Dicoogle team or by the community. */
    maintainer: z.enum(['team', 'community']).optional(),
    label: z.string().optional(),
    /**
     * Where the claim comes from, shown under each item. Optional: when omitted the page
     * derives it from `doi` or a GitHub `link` (e.g. "DOI 10.1109/…", "github.com/owner/repo").
     */
    sources: z.array(z.object({ label: z.string(), url: z.url() })).min(1).optional(),
  }),
});

export const collections = { references, community };
