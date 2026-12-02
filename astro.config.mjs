import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://zipla.in',
  output: 'static',
  trailingSlash: 'always',
  integrations: [
    react(),
    sitemap(),
  ],
  build: {
    // Home CSS is ~14.5 KiB gzipped in total (under 16 KiB), so it ships inside the HTML: no render-blocking CSS request.
    inlineStylesheets: 'always',
  },
});
