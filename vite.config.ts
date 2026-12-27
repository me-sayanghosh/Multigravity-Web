/// <reference types="vitest/config" />
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, URL } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';
import { securityHeaders } from './src/config/securityHeaders';
import {
  privatePages,
  render404Html,
  renderPageHtml,
  renderPrivatePageHtml,
} from './src/config/seo';
import { renderRobots, renderSitemap, sitemapPaths } from './src/config/sitemap';

/** Writes sitemap.xml and robots.txt into the build from src/config/sitemap.ts. */
function seoFiles(): Plugin {
  return {
    name: 'seo-files',
    apply: 'build',
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: renderSitemap() });
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: renderRobots() });
    },
  };
}

/**
 * Writes the HTML file of every page, and 404.html. Each has its own title,
 * description, canonical URL, share tags and structured data (see
 * src/config/seo.ts), so search engines get them without running any script.
 * With a 404.html, Cloudflare Pages answers 404 for anything unknown. Without
 * one it sends index.html, also for a script that is missing for a moment
 * during a deploy, and browsers would keep that for a year.
 */
function pageFiles(): Plugin {
  let outDir = 'dist';
  return {
    name: 'page-files',
    apply: 'build',
    configResolved(config) {
      outDir = path.resolve(config.root, config.build.outDir);
    },
    closeBundle() {
      const index = path.join(outDir, 'index.html');
      const template = fs.readFileSync(index, 'utf8');
      fs.writeFileSync(index, renderPageHtml(template, '/'));
      for (const page of sitemapPaths().filter((p) => p !== '/')) {
        const file = path.join(outDir, `${page}.html`);
        fs.mkdirSync(path.dirname(file), { recursive: true });
        fs.writeFileSync(file, renderPageHtml(template, page));
      }
      for (const [page, title] of Object.entries(privatePages)) {
        fs.writeFileSync(path.join(outDir, `${page}.html`), renderPrivatePageHtml(template, title));
      }
      fs.writeFileSync(path.join(outDir, '404.html'), render404Html(template));
    },
  };
}

/** Fonts the first screen needs: the hero heading (Inter Tight) and body text (Inter). */
const PRELOAD_FONTS = [
  /\/inter-tight-latin-wght-normal-[\w-]+\.woff2$/,
  /\/inter-latin-wght-normal-[\w-]+\.woff2$/,
];

/** Adds <link rel="preload"> for those fonts, using their hashed build names. */
function preloadFonts(): Plugin {
  return {
    name: 'preload-fonts',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(_html, ctx) {
        const files = Object.keys(ctx.bundle ?? {}).map((name) => `/${name}`);
        return PRELOAD_FONTS.flatMap((pattern) => {
          const href = files.find((file) => pattern.test(file));
          if (!href) throw new Error(`preload-fonts: no build file matches ${pattern}`);
          return [
            {
              tag: 'link',
              attrs: { rel: 'preload', as: 'font', type: 'font/woff2', href, crossorigin: '' },
              injectTo: 'head' as const,
            },
          ];
        });
      },
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), seoFiles(), preloadFonts(), pageFiles()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  // The production preview sends the same headers as the deployed site.
  preview: { headers: securityHeaders },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}', 'scripts/**/*.test.mjs'],
    css: true,
  },
});
