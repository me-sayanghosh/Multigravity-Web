/// <reference types="vitest/config" />
import { fileURLToPath, URL } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';
import { securityHeaders } from './src/config/securityHeaders';
import { renderRobots, renderSitemap } from './src/config/sitemap';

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
  plugins: [react(), seoFiles(), preloadFonts()],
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
