# MultiGravity Web

The marketing and download site for the **MultiGravity** desktop app: a command center for running Antigravity CLI agents in parallel, with failover between your own accounts. It presents the app and offers installers for macOS, Windows and Linux.

![The home page](docs/images/home.png)

|                                                Download page                                                 |                       On a phone                        |
| :----------------------------------------------------------------------------------------------------------: | :-----------------------------------------------------: |
| ![The download page, with the recommended build for the visitor's Mac highlighted](docs/images/download.png) | ![The home page at phone width](docs/images/mobile.png) |

> **Live at [multigravity.space](https://multigravity.space)**, on Cloudflare Pages. [docs/RELEASE_LINKS.md](docs/RELEASE_LINKS.md) covers what to change for each release.

## What's here

| Page          | Route                | Notes                                                           |
| ------------- | -------------------- | --------------------------------------------------------------- |
| Home          | `/`                  | Hero with a per-OS download button, tour, features, FAQ         |
| Download      | `/download`          | Tabs for macOS, Windows, Linux; every build, checksums, install |
| Product       | `/product`           | Capabilities and an architecture diagram                        |
| Use cases     | `/use-cases`, `/:id` | Index and one page per use case                                 |
| Releases      | `/releases`          | Changelog and every release's downloads                         |
| Security      | `/security`          | How accounts and tokens are kept apart                          |
| Privacy/Terms | `/privacy`, `/terms` | Drafts, marked as such                                          |
| 404           | anything else        | Friendly, `noindex`                                             |

The layout and styling follow [antigravity.google](https://antigravity.google/). No logo, wordmark, font, image or copy is taken from Google.

## Stack

- [Vite](https://vite.dev) 8, React 19, TypeScript 5.9 (strict), React Router 7
- Plain CSS: CSS Modules plus design tokens (custom properties) in cascade layers. No UI library.
- Self-hosted fonts (Inter, Inter Tight, JetBrains Mono), Latin subsets only
- Vitest and Testing Library for unit tests, Playwright for end-to-end
- ESLint 9 (typescript-eslint, react-hooks, jsx-a11y) and Prettier

## Getting started

You need Node 22 or later (see `.nvmrc`).

```bash
npm install
npm run dev
```

The dev server runs at http://localhost:5173.

## Scripts

| Script                       | What it does                                                  |
| ---------------------------- | ------------------------------------------------------------- |
| `npm run dev`                | Vite dev server                                               |
| `npm run build`              | Type-check, then build to `dist/` (also writes `sitemap.xml`) |
| `npm run preview`            | Serve `dist/` with the production security headers            |
| `npm run lint`               | ESLint                                                        |
| `npm run typecheck`          | TypeScript without output                                     |
| `npm run format`             | Prettier, write (`format:check` to only check)                |
| `npm test`                   | Unit tests (also runs `scripts/*.test.mjs`)                   |
| `npm run e2e`                | Playwright on Chromium: desktop, tablet and phone             |
| `npm run e2e:cross`          | Playwright on Firefox, WebKit and iPhone WebKit               |
| `npm run lighthouse`         | Lighthouse budget on every page (serve a build first)         |
| `npm run axe`                | axe-core over 27 page and state combinations                  |
| `npm run keyboard`           | Keyboard-only walkthrough of every page                       |
| `npm run bundle:report`      | What is in the main bundle, by package                        |
| `npm run sync:downloads`     | Fill real sizes and checksums from a GitHub Release           |
| `npm run og:render`          | Re-render `public/og-image.png`                               |
| `npm run readme:screenshots` | Re-take the screenshots above                                 |

`axe`, `keyboard` and `lighthouse` expect a served build: `npm run build && npx vite preview --port 4173`. `axe`, `keyboard`, `og:render` and `screenshots:capture` borrow Playwright or the app's source from the desktop repository, expected at `../Multigravity` (override with `MG_DESKTOP_REPO`); the E2E suite and `readme:screenshots` use this repo's own `@playwright/test`.

## How it's put together

```text
src/
├── app/         Root component, routes (every page but Home is lazy-loaded)
├── pages/       One folder per route
├── components/  UI primitives (Button, Tabs, CodeBlock, Seo, ErrorBoundary...)
├── layout/      Shell: nav bar, footer, announcement, page loading and error states
├── content/     Copy as data: features, FAQ, use cases, changelog, legal
├── config/      Site facts, navigation, release and download matrix, headers
├── hooks/       usePlatform, useCopyToClipboard, useScrolled...
├── lib/         Framework-free helpers: platform detection, checksum commands
├── styles/      Tokens, base styles, utilities (incl. print)
└── assets/      Screenshots (AVIF/WebP, three widths) and fonts
e2e/             Playwright specs and visual baselines
scripts/         Audits, image tooling, release sync
docs/            Guides and README images
```

The `@/` alias points to `src/`.

Some choices worth knowing about:

- **Config drives the pages.** The eight installers come from one function, `buildDownloads()` in `src/config/downloads.ts`; the home hero, the download tabs, the Releases page, the sitemap and the structured data all read from the same release and site config. Change a version in one place.
- **OS detection** (`src/lib/detectPlatform.ts`) prefers Client Hints, falls back to the user-agent, and says "Download" with no OS rather than guess for phones and ChromeOS. Apple Silicon versus Intel is a best guess, labelled "Most likely" when uncertain.
- **Design tokens** live in `src/styles/tokens/` in cascade layers (`reset, tokens, base, themes, utilities`); component CSS Modules are unlayered, so they always win without specificity games. Muted text and the accent colour are chosen to meet WCAG AA contrast, and a test checks them.
- **Showcase mode** is the single flag `IS_SHOWCASE` in `src/config/releases.ts`.
- **Privacy:** no cookies and no cross-site tracking. Cloudflare Web Analytics counts visits and page speed. Download analytics exist but are off (`src/config/analytics.ts`), respect Do Not Track and Global Privacy Control, and send only the chosen build.
- **Errors:** a page that fails to render or load keeps the header and footer and shows a plain-language fallback; a root boundary covers the shell.

## Quality gates

Every commit passes lint, types, unit tests and the build. Beyond that:

- **Unit tests:** 309, covering config, detection, components, pages and the release-sync script.
- **End-to-end:** home CTA per OS (with a properly spoofed platform), download tabs, hash routing and copy, the mobile drawer, a link crawler that fails on any link to the 404 or to a missing `#hash`, five widths from 360 to 1920px, and strict-CSP checks. 24 visual baselines on Chromium. Also run on WebKit.
- **Lighthouse (mobile):** performance 94–99, accessibility, best practices and SEO 100 on every page (the 404's SEO is lower on purpose: it is `noindex`).
- **axe:** no violations across 27 page and state combinations. **Keyboard:** every page reachable, visible focus, menus and tabs operable.

## CI

GitHub Actions in `.github/workflows/`:

- `ci.yml`: format, lint (zero warnings), typecheck, unit tests, build, on every pull request and push to `main`.
- `e2e.yml`: Chromium on three viewports, plus Firefox, WebKit and iPhone WebKit as separate jobs. The visual specs are skipped there because their baselines were made on macOS; run the manual `visual-baselines.yml` workflow to produce Linux ones, then commit them.

## Deploy

The site is static. [vercel.json](vercel.json) is ready for Vercel: it builds with `npm run build`, serves `dist/`, rewrites unknown paths to `index.html`, caches hashed assets for a year and always revalidates `index.html`.

1. Import the repository in Vercel (framework: Vite; the config is picked up from `vercel.json`).
2. Set `site.url` in `src/config/site.ts` to the real origin before the first deploy. It feeds canonical links, `sitemap.xml` and the social image.
3. Add the domain. Vercel serves HTTPS and redirects HTTP.

For another static host, serve `dist/`, send every unknown path to `index.html` (with a 200), and send the headers from `src/config/securityHeaders.ts`.

**Security headers** (Content-Security-Policy, HSTS, `nosniff`, referrer and permissions policies) come from `src/config/securityHeaders.ts`. `vercel.json` must carry the same values (a test checks), and `vite preview` serves them, so the E2E suite runs under the real policy. The CSP allows no inline script or style, so if you turn on analytics or the newsletter form, add their origin to `connect-src` in both places.

## Going live with real downloads

See [docs/RELEASE_LINKS.md](docs/RELEASE_LINKS.md): publish the release, `npm run sync:downloads`, set `IS_SHOWCASE = false`, replace the one showcase E2E test. It also lists what must be settled before launch (legal review, the Google-terms question, version numbers, the domain).

## Screenshots of the app

The product screenshots under `src/assets/screenshots/` show the real desktop app with the same sample accounts and projects as the film, so no real account or token ever appears. `npm run screenshots:capture` builds a patched copy of the app and saves the shots to `assets-src/screenshots/` (macOS, with Rust and ffmpeg; it expects the desktop repository next to this one), and `npm run screenshots:optimize` converts them to AVIF and WebP at 640, 960 and 1440px. Which moments are shot is decided by `stills()` in [`scripts/film/capture/app.patch`](scripts/film/README.md).

## Conventions

- One commit per plan step ([IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md)), using [Conventional Commits](https://www.conventionalcommits.org) (`feat:`, `fix:`, `style:`, `chore:`, `test:`, `docs:`, `ci:`).
- Lint, types, tests and the build must pass before every commit.
