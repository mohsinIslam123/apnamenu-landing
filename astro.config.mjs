import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import { PAGE_LASTMOD, normalizePath } from './src/lib/seo.js';

export default defineConfig({
  site: 'https://zipla.in',
  output: 'static',
  trailingSlash: 'always',
  integrations: [
    react(),
    sitemap({
      // <lastmod> comes from the one page-date map in src/lib/seo.js (PAGE_LASTMOD), keyed by normalized pathname.
      // A page without a date fails the build instead of silently shipping without <lastmod>.
      serialize(item) {
        const path = normalizePath(new URL(item.url).pathname);
        const lastmod = PAGE_LASTMOD[path];
        if (!lastmod) throw new Error(`[sitemap] No PAGE_LASTMOD date for ${path}. Add it to src/lib/seo.js.`);
        return { ...item, lastmod };
      },
    }),
  ],
  build: {
    // Home CSS is ~14.5 KiB gzipped in total (under 16 KiB), so it ships inside the HTML: no render-blocking CSS request.
    inlineStylesheets: 'always',
  },
});
