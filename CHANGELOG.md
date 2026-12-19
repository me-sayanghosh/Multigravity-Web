# Changelog

All notable changes to the MultiGravity website. This is the site's own
history, separate from the desktop app's releases (see `src/content/changelog.ts`
for those).

## Unreleased

- Brought up to date with desktop 0.1.7: the release and its notes on the Releases page,
  the download sizes and checksums, and the announcement bar. The sign-in step says that
  Windows asks for the code Google shows.
- Search: every page now has its own title, description, canonical URL, keywords and share
  tags written into its HTML file at build time. Before, all pages shipped the home page's tags
  until JavaScript ran. Titles and descriptions for every page are in `src/config/seo.ts`.
- Structured data (JSON-LD) on every page: Organization, WebSite, breadcrumbs, and the app
  (SoftwareApplication) on Home and Download, plus the FAQ on Home. No prices are stated, as
  there is no checkout yet.
- The built pages also carry a plain HTML copy of their heading and text for crawlers that do
  not run JavaScript. The 404 is `noindex` and has no canonical URL.
- Six new FAQ answers for what people search for (what it is, running several Antigravity
  agents, several Google accounts, quota, installing, operating systems).
- Added `llms.txt`, an Atom feed link in the head, social image alt text, and a place for
  Google and Bing verification tokens (`site.seo.verification`). `docs/SEO.md` says what is
  left to do outside the code.
- The Product menu no longer says "end-to-end encryption", which left the app with the phone
  companion.
- On a phone the navbar is a plain light bar across the top, with a black logo, black
  "MultiGravity" text, a black Download button and menu icon, instead of the dark notch.
- Brought up to date with desktop 0.1.6: releases 0.1.4 to 0.1.6 and their notes on the
  Releases page (0.1.3 was never published), the download sizes and checksums, and the
  announcement bar. The sign-in step no longer mentions "Use Business Account", which the
  app removed in 0.1.3, and now describes the one-button sign-in and the automatic CLI install.
- The tour under the hero is now a 30-second recording of the current app (0.1.6) instead
  of four screenshots of the old one. It plays silently while on screen and can be paused
  by clicking it. `scripts/film` records and renders it again for a new release.
- The navbar is one continuous outline: a notch with smooth shoulders that melts off the top
  edge and springs into a floating pill as the page scrolls, and back again.
- The arc of icons under the film is now a wave of icons across the full width of the page. It
  drifts by itself, moves with the scroll, and stands still with reduced motion.
- New screenshots of the current app in Features, Use cases and Product, with the film's
  sample accounts. `npm run screenshots:capture` takes them; the old Electron script is gone.
- Copy no longer mentions what the current app does not have: the Overview page, workspace
  presets, reordering a queue, side-by-side diffs, editing a command before approving it,
  read-only folders, and custom ignore rules.
- The site no longer says accounts run in parallel: agents do, and the next account takes
  over when one runs out of quota. Share image included.
- The platform links under the hero are at least 24px tall, so they are easier to tap.
- The two plans line up row by row: names, prices, notes, lists and buttons.
- Install pop-up (one command, script link, installer fallback) and a plans section
  on the home page that every Download button scrolls to.
- Free for 48 hours, then Pro: $3 a month, or $19 once (shown against a struck-through
  $39). Front end only for now: no checkout is connected.
- Removed the phone companion everywhere (feature, FAQ, security and legal copy,
  diagram, download-page block, nav link) and the GitHub buttons.

## 1.0.0

First complete version of the site, in showcase mode: the download links use
the real file names but no release is published yet
([docs/RELEASE_LINKS.md](docs/RELEASE_LINKS.md) covers the switch).

### Pages

- **Home:** hero with a download button named for the visitor's OS, product tour,
  features, security summary, use cases, shortcuts, FAQ.
- **Download:** macOS, Windows and Linux tabs (eight builds: dmg, exe, AppImage,
  deb, on x64 and ARM64), the recommended build for the visitor's device, SHA-256
  checksums with the command to verify them, install steps, terminal install,
  requirements, and the phone companion.
- **Product, Use cases (index and detail), Releases, Security, Privacy, Terms, 404.** Privacy and Terms are drafts and say so.

### Quality

- **Performance:** Lighthouse (mobile) 94–99 on every page; Latin-subset fonts,
  responsive AVIF/WebP screenshots, a 337 kB main bundle with every other page
  loaded on demand.
- **Accessibility:** Lighthouse 100 and zero axe violations across 27 page and
  state combinations; keyboard-only operation checked on every page; WCAG AA
  contrast enforced by a test; reduced motion respected, including delays.
- **SEO:** per-page title, description and canonical; social image; JSON-LD;
  `sitemap.xml` and `robots.txt`; the 404 is `noindex`.
- **Privacy and security:** no cookies, trackers or third-party requests; a strict
  Content-Security-Policy with no inline script or style, HSTS, `nosniff`,
  referrer and permissions policies; download analytics exist but are off and
  honour Do Not Track and Global Privacy Control.
- **Resilience:** a page that fails to render or load shows a friendly fallback
  and keeps the header and footer.
- **Print:** the download page prints as a plain document with all three OS
  sections.

### Testing and delivery

- 309 unit tests; Playwright end-to-end on desktop, tablet and phone (Chromium)
  and WebKit, 24 visual baselines, a link crawler, responsive checks at five
  widths, and CSP checks.
- GitHub Actions for lint, types, tests, build and E2E (Firefox and WebKit as
  separate jobs); `vercel.json` with SPA rewrites and cache rules.
- `npm run sync:downloads` fills real sizes and checksums from a GitHub Release.

### Known gaps

- **Firefox** is configured (`npm run e2e:cross`) but has not been run: it would
  not launch in the sandboxed environment the site was built in.
- **Visual baselines** are macOS-only; CI skips them until Linux baselines are
  generated with the manual workflow.
- **Checksum Copy button** is untested until real checksums exist.
- Before launch: legal review of the draft Privacy and Terms; the Google
  Antigravity terms question; matching version numbers between the app and its
  changelog; verified OS minimums; confirming the `multigravity.app` domain and
  the `multigravity/multigravity` repository, both taken from the desktop
  configuration.
