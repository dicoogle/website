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

export const collections = { references };
