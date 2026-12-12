// @ts-check
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'astro/config';

import tailwindcss from '@tailwindcss/vite';

import sitemap from '@astrojs/sitemap';
import { isIndexableUrl } from './src/data/indexing.ts';
import { lastCommitDate, sourcesFor } from './src/lib/lastmod.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));

// https://astro.build/config
export default defineConfig({
  site: 'https://www.draligianamaffini.com.br',
  trailingSlash: 'always',
  output: 'static',

  vite: {
    plugins: [tailwindcss()],
    build: {
      // CSP in public/_headers is script-src 'self' (no hashes, no 'unsafe-inline').
      // Never inline processed <script> chunks; keep the default for CSS and images.
      assetsInlineLimit: (filePath) => (filePath.endsWith('.js') ? false : undefined),
    },
  },

  integrations: [
    sitemap({
      filter: (page) => isIndexableUrl(page),
      serialize(item) {
        const lastmod = lastCommitDate(repoRoot, sourcesFor(item.url));
        if (lastmod) item.lastmod = lastmod;
        return item;
      },
    }),
  ],
});