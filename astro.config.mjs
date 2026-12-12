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