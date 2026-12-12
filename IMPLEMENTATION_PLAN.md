# MultiGravity Web — Implementation Plan

Marketing and download site for the **MultiGravity** desktop app (`../Multigravity`), modelled on the layout and design language of antigravity.google.

**Status:** Draft. Waiting for approval. No code has been written yet.

---

## 0. Ground rules

### What "same styling" means here

We match the reference's **design system and layout**:

- Light, airy canvas (`#FFFFFF` surface, `#121317` ink, `#F8F9FC` / `#EFF2F7` containers).
- Near-black pill buttons (`border-radius: 9999px`), ghost secondary pills.
- Large, tight display type (107px hero, negative letter-spacing, weight ~450).
- A 52px sticky nav, an announcement bar, and a hero with an animated particle canvas.
- Product cards with screenshots, use-case cards, a newsletter block, a closing download block, and a multi-column footer.
- A `/download` page with OS tabs, an architecture button grid, minimum requirements, and a CLI install snippet.

We **do not** copy Google's logo, the "Antigravity" wordmark, the Google Sans fonts (those are Google's), their images, or their copy text. MultiGravity gets its own logo (built from the existing `apps/desktop/assets/icon.png`), its own copy, and an open-licence font with the same feel (Inter Tight or Manrope for display, Inter for body, JetBrains Mono for code). This keeps the site safe to publish.

### Real download formats (from `apps/desktop/electron-builder.yml`, v0.1.0)

| OS      | Architectures                      | Format                 | File name                                                                                      |
| ------- | ---------------------------------- | ---------------------- | ---------------------------------------------------------------------------------------------- |
| macOS   | Apple Silicon (arm64), Intel (x64) | `.dmg`                 | `MultiGravity-0.1.0-arm64.dmg` / `-x64.dmg`                                                    |
| Windows | x64, ARM64                         | NSIS `.exe`            | `MultiGravity-Setup-0.1.0-x64.exe` / `-arm64.exe`                                              |
| Linux   | x64, ARM64                         | `.AppImage` and `.deb` | `MultiGravity-0.1.0-x86_64.AppImage`, `multi-gravity_0.1.0_amd64.deb`, plus the arm64 versions |

Downloads point to GitHub Releases (`publish.provider: github`). Because this is a showcase, every URL lives in **one config file**, so swapping to real links later is a one-line change.

### Tech stack

- **Vite + React 19 + TypeScript**, the same stack as the desktop app's renderer.
- **React Router** for `/`, `/download`, `/product`, `/use-cases`, `/releases`, `/security`, and a 404 page.
- **Plain CSS with design tokens** (CSS custom properties and CSS Modules). No Tailwind, so the token system mirrors the reference 1:1.
- **Vitest + Testing Library** for unit tests, **Playwright** for E2E and visual checks.
- Static build output, deployable to Vercel, Netlify or GitHub Pages.

### Commit discipline

- Every step below is **one commit** and leaves the site building (`npm run build` passes).
- Commit format: Conventional Commits (`feat:`, `style:`, `chore:`, `test:`, `docs:`).
- Work on branch `feature/website-v1`. Merge to `main` at the end of each phase.

---

## Phase 1 — Project bootstrap (steps 1–14)

1. `git init`, add `.gitignore` (node_modules, dist, .DS_Store, .env*), and commit this plan. — `chore: init repo with implementation plan`
2. Scaffold Vite React-TS app in place (`npm create vite@latest . -- --template react-ts`). — `chore: scaffold vite react-ts app`
3. Remove Vite demo assets, counter, and default CSS. — `chore: strip vite boilerplate`
4. Pin Node version with `.nvmrc` (22) and `engines` in package.json. — `chore: pin node 22`
5. Add strict `tsconfig` options (`strict`, `noUncheckedIndexedAccess`, path alias `@/*`). — `chore: strict typescript config with path alias`
6. Configure the Vite alias `@` → `src`. — `chore: vite path alias`
7. Add ESLint flat config (typescript-eslint, react-hooks, jsx-a11y). — `chore: eslint setup`
8. Add Prettier and `.prettierrc`, matching the desktop repo's style. — `chore: prettier setup`
9. Add `.editorconfig`. — `chore: editorconfig`
10. Add npm scripts: `dev`, `build`, `preview`, `lint`, `format`, `typecheck`, `test`. — `chore: npm scripts`
11. Install Vitest, jsdom, and Testing Library, and write one smoke test. — `test: vitest + testing-library smoke test`
12. Install React Router and create an empty route shell (`/` and `*`). — `feat: router shell`
13. Create the folder structure: `src/{app,pages,components,sections,styles,config,hooks,lib,assets}`. — `chore: source folder structure`
14. Add `README.md` with setup, scripts, and structure. — `docs: readme`

## Phase 2 — Design tokens & global styles (steps 15–34)

15. Add `styles/tokens/palette.css` with the grey scale (0 → 1200) and an accent blue. — `style: palette tokens`
16. Add semantic surface tokens (surface, on-surface, containers, inverse). — `style: semantic surface tokens`
17. Add outline tokens (outline, outline-variant, inverse). — `style: outline tokens`
18. Add the typography scale (landing 107px → xs 12.5px, with line-height and letter-spacing). — `style: type scale tokens`
19. Add spacing tokens (xs 4px → 7xl 180px). — `style: spacing tokens`
20. Add radius tokens (xs 4px → 2xl 48px, rounded 9999px). — `style: shape tokens`
21. Add easing and duration tokens (ease-in/out quad, cubic, expo). — `style: motion tokens`
22. Add breakpoint values (360, 425, 767, 1024, 1440, 1600) as TS constants and custom media. — `style: breakpoints`
23. Add grid tokens (12 columns, 64px gutter, 72px page margin, responsive overrides). — `style: grid tokens`
24. Self-host the fonts (Inter Tight variable, Inter variable, JetBrains Mono) with `@font-face` and `font-display: swap`. — `style: self-hosted fonts`
25. Add a modern CSS reset. — `style: css reset`
26. Add base element styles (body, headings, links, selection, focus-visible ring). — `style: base element styles`
27. Add typography utility classes (`.t-landing`, `.t-6xl` … `.t-xs`). — `style: typography utilities`
28. Add layout utilities (`.container`, `.grid-12`, `.stack`, `.cluster`). — `style: layout utilities`
29. Add `prefers-reduced-motion` global overrides. — `style: reduced motion support`
30. Add a `.visually-hidden` helper and a skip-link style. — `style: a11y helpers`
31. Add a dark-section token scope (`[data-theme="inverse"]`). — `style: inverse theme scope`
32. Load all style layers in `main.tsx` using `@layer` order. — `style: wire style layers`
33. Build a hidden `/_tokens` dev route that previews every token. — `feat: token preview page (dev only)`
34. Add a Vitest test that asserts the token file defines the required variables. — `test: token presence`

## Phase 3 — Brand & content config (steps 35–46)

35. Create the MultiGravity logo mark SVG from the desktop `icon.png` style. — `feat: logo mark svg`
36. Create a horizontal wordmark lockup component (`<Logo />`). — `feat: logo component`
37. Generate favicons (ico, 32/192/512 png, apple-touch, svg). — `chore: favicons`
38. Add `site.webmanifest` and theme-color. — `chore: web manifest`
39. Add `config/site.ts` with name, tagline, URLs, and social links. — `feat: site config`
40. Add `config/releases.ts`: version, release date, and changelog URL. — `feat: release config`
41. Add `config/downloads.ts`: a typed matrix of OS × arch × format → `{url, size, sha256, label}`. — `feat: download matrix config`
42. Add `config/requirements.ts` with minimum OS requirements (macOS 13+, Win10 64-bit+, glibc ≥ 2.28, libsecret). — `feat: system requirements config`
43. Add `config/navigation.ts` with nav groups and footer columns. — `feat: navigation config`
44. Add `content/features.ts` with feature copy taken from the desktop README (multi-account isolation, worktrees, diff review, task queues, remote companion, E2EE). — `feat: feature content`
45. Add `content/useCases.ts` (solo dev juggling accounts, team lead, security-conscious dev). — `feat: use case content`
46. Add `content/faq.ts` and `content/changelog.ts` (seeded from CHANGELOG.md). — `feat: faq & changelog content`

## Phase 4 — Core UI primitives (steps 47–66)

47. `Button` with primary pill (ink bg, white text) and its padding and size variants. — `feat(ui): primary button`
48. `Button` secondary/ghost variant (container bg). — `feat(ui): secondary button`
49. `Button` with a trailing icon slot (download arrow, external arrow). — `feat(ui): button icon slot`
50. Polymorphic `Button` that renders as `a` or `Link`. — `feat(ui): polymorphic button`
51. Hover and press states with motion tokens. — `style(ui): button interactions`
52. `Icon` set as inline SVG components (apple, windows, linux, download, arrow-up-right, chevron, copy, check, play, menu, close, github, x, linkedin, youtube). — `feat(ui): icon set`
53. `Badge` / `Chip` (the "New" pill). — `feat(ui): badge`
54. `Tag` for category labels. — `feat(ui): tag`
55. `Card` base with radius-lg and container bg. — `feat(ui): card`
56. `MediaFrame` for screenshots and video, with rounded corners and an outline. — `feat(ui): media frame`
57. `Tabs` (accessible roving tabindex, ARIA). — `feat(ui): tabs`
58. Unit tests for `Tabs` keyboard navigation. — `test(ui): tabs keyboard nav`
59. `CodeBlock` with mono font and a copy button. — `feat(ui): code block`
60. `useCopyToClipboard` hook with a "Copied" state. — `feat(hooks): clipboard hook`
61. `Accordion` for the FAQ. — `feat(ui): accordion`
62. `TextField` and `Checkbox` for the newsletter. — `feat(ui): form fields`
63. `Section` wrapper (spacing rhythm, optional inverse theme). — `feat(ui): section wrapper`
64. `SectionHeading` (eyebrow, title, lead). — `feat(ui): section heading`
65. `ExternalLink` with a ↗ icon and `rel` safety. — `feat(ui): external link`
66. Tests for Button variants and the CodeBlock copy behaviour. — `test(ui): button & codeblock`

## Phase 5 — Layout chrome (steps 67–82)

67. `AppLayout` with header, main, and footer slots, plus a skip link. — `feat(layout): app layout`
68. `NavBar` structure: logo, link groups, right-side actions. — `feat(layout): navbar structure`
69. Style the NavBar: 52px height, sticky, blurred translucent bg on scroll. — `style(layout): navbar styling`
70. `useScrolled` hook to toggle the nav shadow and background. — `feat(hooks): scroll state`
71. Desktop dropdown / mega-menu for "Product" and "Resources". — `feat(layout): nav dropdowns`
72. Keyboard and focus handling for the dropdowns (Esc, arrow keys). — `feat(layout): dropdown a11y`
73. Mobile menu button and full-screen drawer. — `feat(layout): mobile nav drawer`
74. Body scroll lock and focus trap while the drawer is open. — `feat(layout): drawer focus trap`
75. Nav "Download" CTA that shows the detected-OS label. — `feat(layout): nav download cta`
76. `AnnouncementBar` with a "New" badge, link, and dismiss (persisted in localStorage). — `feat(layout): announcement bar`
77. `Footer` brand block and tagline. — `feat(layout): footer brand`
78. Footer link columns (Product, Resources, Company). — `feat(layout): footer columns`
79. Footer bottom row (legal links, social icons, ©). — `feat(layout): footer bottom row`
80. Responsive footer collapse. — `style(layout): footer responsive`
81. `ScrollToTop` on route change and hash-anchor scrolling. — `feat(layout): scroll restoration`
82. Tests: the nav renders all links and the mobile drawer opens and closes. — `test(layout): nav & drawer`

## Phase 6 — Platform detection (steps 83–90)

83. `lib/detectPlatform.ts`: OS from `userAgentData` with a UA fallback. — `feat(lib): os detection`
84. Architecture detection (`userAgentData.getHighEntropyValues(['architecture','bitness'])`). — `feat(lib): arch detection`
85. Apple Silicon heuristic (WebGL renderer check) with a safe fallback to "choose". — `feat(lib): apple silicon heuristic`
86. `usePlatform` hook (SSR-safe, memoised). — `feat(hooks): usePlatform`
87. `getRecommendedDownload(platform)` resolver against the download matrix. — `feat(lib): recommended download resolver`
88. Unit tests for detection across a table of UA strings. — `test(lib): os/arch detection`
89. Unit tests for the resolver, including fallbacks (unknown OS → download page). — `test(lib): download resolver`
90. `?os=` query override for testing and sharing. — `feat(lib): os query override`

## Phase 7 — Home page (steps 91–118)

91. Home page route and section skeleton. — `feat(home): page skeleton`
92. Hero layout: logo lockup, landing-size headline, sub copy. — `feat(home): hero layout`
93. Hero CTAs: "Download for {OS}" primary and "View on GitHub" secondary. — `feat(home): hero ctas`
94. Hero "Available on macOS, Windows, Linux" line with OS icons. — `feat(home): hero platform line`
95. `ParticleField` canvas: DPR-aware sizing and a resize observer. — `feat(fx): particle canvas base`
96. Particles: multi-colour dots drifting with noise. — `feat(fx): particle motion`
97. Pointer interaction: particles repel and attract around the cursor (the "gravity" theme). — `feat(fx): cursor gravity interaction`
98. Pause when off-screen (IntersectionObserver) or when the tab is hidden. — `perf(fx): pause offscreen`
99. Static fallback for reduced motion. — `a11y(fx): reduced motion fallback`
100.  Headline entrance animation (staggered words). — `style(home): hero entrance animation`
101.  Product video / screenshot showcase under the hero, with a play intro button. — `feat(home): hero media showcase`
102.  Capture real app screenshots from the desktop app and optimise them to AVIF/WebP. — `chore(assets): app screenshots`
103.  Intro statement section (large single paragraph). — `feat(home): intro statement`
104.  Scroll-reveal hook (`useInView`) for fade-up effects. — `feat(hooks): useInView reveal`
105.  Feature card 1: parallel multi-account workspace. — `feat(home): feature multi-account`
106.  Feature card 2: git worktree isolation and diff review. — `feat(home): feature worktrees`
107.  Feature card 3: task queues and workspace presets. — `feat(home): feature queues`
108.  Feature card 4: zero-knowledge mobile companion (PWA). — `feat(home): feature mobile companion`
109.  Sticky or alternating layout for the feature cards on desktop. — `style(home): feature layout`
110.  Security highlight band (E2EE, no token sharing, outbound-only), on an inverse theme. — `feat(home): security band`
111.  "Built for developers" use-case grid (3 cards). — `feat(home): use case grid`
112.  Use-case card hover (image zoom, arrow nudge). — `style(home): use case hover`
113.  Keyboard shortcuts / power-user strip. — `feat(home): shortcuts strip`
114.  "Free & open" vs "For teams" split block. — `feat(home): audience split`
115.  FAQ section using the Accordion. — `feat(home): faq`
116.  Newsletter / "Stay in sync" block (client-side only, with a success state). — `feat(home): newsletter block`
117.  Closing download block with OS-specific primary buttons. — `feat(home): closing download block`
118.  Home page responsive pass (≤1024, ≤767, ≤425). — `style(home): responsive pass`

## Phase 8 — Download page (steps 119–138)

119. `/download` route and page header ("Download MultiGravity", version badge). — `feat(download): page header`
120. "View previous releases" link. — `feat(download): previous releases link`
121. OS tabs (macOS / Windows / Linux), defaulting to the detected OS. — `feat(download): os tabs`
122. Sync the selected tab with the URL hash (`#mac`, `#windows`, `#linux`). — `feat(download): tab url sync`
123. `DownloadOption` component: arch label, format, size, and download button. — `feat(download): download option component`
124. macOS panel: Apple Silicon / Intel `.dmg`. — `feat(download): macos panel`
125. Windows panel: x64 / ARM64 `.exe` installer. — `feat(download): windows panel`
126. Linux panel: AppImage and `.deb` for x64 and ARM64. — `feat(download): linux panel`
127. Highlight the recommended build ("Recommended for your device"). — `feat(download): recommended highlight`
128. Per-OS system requirements list. — `feat(download): system requirements`
129. SHA-256 checksum reveal with a copy button. — `feat(download): checksums`
130. Install steps per OS (drag to Applications; SmartScreen note; `chmod +x` / `apt install ./…deb`). — `feat(download): install instructions`
131. Terminal install snippet (CodeBlock), e.g. a `curl` script and `winget` placeholders. — `feat(download): cli install snippets`
132. Prerequisites block: Node not needed; Git required; Antigravity CLI `agy` ≥ 1.5.19. — `feat(download): prerequisites`
133. Mobile companion block (PWA: "open on your phone, pair by QR"). — `feat(download): mobile companion block`
134. Post-click "Thanks for downloading" toast and inline next steps. — `feat(download): post-download state`
135. Showcase mode: show a "demo build" note when a URL is a placeholder. — `feat(download): showcase placeholder handling`
136. Responsive pass for the download page. — `style(download): responsive pass`
137. Tests: tabs switch panels, the recommended build is highlighted, and the hash syncs. — `test(download): tabs & recommendation`
138. Tests: every matrix entry renders a valid link. — `test(download): matrix links`

## Phase 9 — Secondary pages (steps 139–150)

139. `/product` page: overview hero and a detailed feature breakdown. — `feat(product): page`
140. Architecture diagram (desktop ↔ relay ↔ PWA) as an SVG. — `feat(product): architecture diagram`
141. `/use-cases` index page. — `feat(use-cases): index page`
142. `/use-cases/:slug` detail template. — `feat(use-cases): detail template`
143. `/releases` page: version list with per-release download links. — `feat(releases): page`
144. Changelog entry rendering (Added / Changed / Fixed groups). — `feat(releases): changelog entries`
145. `/security` page summarising E2EE, isolation, and the threat model (from docs/SECURITY.md). — `feat(security): page`
146. `/privacy` and `/terms` placeholder pages (from docs/TERMS_AND_COMPLIANCE.md). — `feat(legal): privacy & terms pages`
147. Styled 404 page with particle background. — `feat(404): not found page`
148. Route-level code splitting (`React.lazy`) with a loading fallback. — `perf: route code splitting`
149. Page transitions (fade, View Transitions API where supported). — `style: page transitions`
150. Breadcrumbs or back links on detail pages. — `feat: breadcrumbs`

## Phase 10 — SEO, performance & accessibility (steps 151–164)

151. `<Seo>` component for title, description, canonical, and OG/Twitter tags per route. — `feat(seo): meta component`
152. OG share image (1200×630). — `chore(seo): og image`
153. JSON-LD `SoftwareApplication` schema with OS and download info. — `feat(seo): software application schema`
154. `robots.txt` and `sitemap.xml` generation. — `chore(seo): robots & sitemap`
155. Image pipeline: responsive `srcset`, lazy loading, width and height set. — `perf: responsive images`
156. Font preloading and subsetting. — `perf: font preload & subset`
157. Bundle analysis, with any heavy dependencies trimmed. — `perf: bundle trim`
158. Lighthouse budget (Perf ≥ 90, A11y 100). Fix the findings. — `perf: lighthouse fixes`
159. Accessibility audit (axe) for contrast, labels, landmarks. Fix the findings. — `a11y: audit fixes`
160. Keyboard-only walkthrough of every page. Fix any focus issues. — `a11y: keyboard fixes`
161. Screen-reader labels for the OS icons and download buttons. — `a11y: download labels`
162. Print stylesheet for the download/install page. — `style: print styles`
163. Analytics hook stub (privacy-friendly; off by default) for download clicks. — `feat: download analytics stub`
164. Error boundary with a friendly fallback. — `feat: error boundary`

## Phase 11 — E2E testing & QA (steps 165–172)

165. Playwright setup with desktop, tablet, and mobile projects. — `test(e2e): playwright setup`
166. E2E: home renders, hero CTA links to the right OS build (UA spoofed per OS). — `test(e2e): home cta per os`
167. E2E: download page tabs, hash routing, and checksum copy. — `test(e2e): download flows`
168. E2E: mobile nav drawer and footer links. — `test(e2e): mobile nav`
169. Visual regression snapshots of key pages at 3 viewports. — `test(e2e): visual snapshots`
170. E2E: the 404 route and every internal link resolves (link crawler). — `test(e2e): link integrity`
171. Cross-browser run (Chromium, WebKit, Firefox). Fix the issues found. — `fix: cross-browser issues`
172. Final responsive polish pass at 360 / 768 / 1024 / 1440 / 1920. — `style: final responsive polish`

## Phase 12 — CI, deploy & handoff (steps 173–180)

173. GitHub Actions: lint, typecheck, unit tests, and build on every PR. — `ci: lint/test/build workflow`
174. GitHub Actions: Playwright E2E job. — `ci: e2e workflow`
175. Deploy config (`vercel.json` with SPA rewrites and cache headers). — `chore(deploy): vercel config`
176. Security headers (CSP, HSTS, referrer policy). — `chore(deploy): security headers`
177. A script that fills `config/downloads.ts` from a GitHub Release (names, sizes, sha256). — `feat(scripts): sync downloads from github release`
178. Document how to swap showcase links for real release links. — `docs: release link swap guide`
179. Update the README with screenshots, the architecture, and the deploy steps. — `docs: final readme`
180. Tag `v1.0.0` of the website and write the release notes. — `chore: release website v1.0.0`

---

## Deliverables at the end

- Pages: Home, Download, Product, Use cases (index and detail), Releases, Security, Privacy, Terms, 404.
- Download coverage: macOS (dmg ×2), Windows (exe ×2), Linux (AppImage ×2, deb ×2) with checksums and requirements.
- Full test suite (unit and E2E) and CI. A static build ready to deploy.

## Open questions for you

1. Do you want the **light theme** exactly like the reference, or a dark variant as well?
2. Where will downloads be hosted: GitHub Releases (`multigravity/multigravity`), or should they stay placeholder links for now?
3. Which deploy target do you want: Vercel, Netlify, or GitHub Pages?
4. Should the newsletter be visual only, or wired to a provider?
