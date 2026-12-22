// @ts-check
import { defineConfig } from 'astro/config';

import sitemap from '@astrojs/sitemap';

// SITE and BASE_PATH are set by the deploy workflow (from actions/configure-pages):
// - GitHub Pages project site: SITE=https://dicoogle.github.io, BASE_PATH=/website
// - custom domain:             SITE=https://dicoogle.com,       BASE_PATH= (empty)
// Locally both default to the production domain at the root.
export default defineConfig({
  site: process.env.SITE || 'https://dicoogle.com',
  base: process.env.BASE_PATH || '/',
  integrations: [sitemap({ filter: (page) => !page.endsWith('/404/') && !page.endsWith('/404') })],
});