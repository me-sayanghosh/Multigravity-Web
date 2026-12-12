# MultiGravity Web

The marketing and download site for the **MultiGravity** desktop app: a parallel multi-account command center for the Antigravity CLI. The site presents the app and offers installers for macOS, Windows and Linux.

The step-by-step build plan is in [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md).

## Stack

- [Vite](https://vite.dev) + React 19 + TypeScript 5.9 (strict)
- React Router 7
- Plain CSS with design tokens (CSS custom properties)
- Vitest + Testing Library (unit tests), Playwright (E2E, added later)
- ESLint 9 (typescript-eslint, react-hooks, jsx-a11y) + Prettier

## Getting started

You need Node 22 or later (see `.nvmrc`).

```bash
npm install
npm run dev
```

The dev server runs at http://localhost:5173.

## Scripts

| Script                 | What it does                               |
| ---------------------- | ------------------------------------------ |
| `npm run dev`          | Start the Vite dev server                  |
| `npm run build`        | Type-check and build to `dist/`            |
| `npm run preview`      | Serve the production build locally         |
| `npm run typecheck`    | Run the TypeScript compiler without output |
| `npm run lint`         | Lint with ESLint                           |
| `npm run format`       | Format all files with Prettier             |
| `npm run format:check` | Check formatting without writing           |
| `npm test`             | Run unit tests once                        |
| `npm run test:watch`   | Run unit tests in watch mode               |

## Project structure

```text
src/
├── app/         App shell: root component and routes
├── pages/       Route-level pages (Home, Download, 404...)
├── sections/    Page sections (Hero, FeatureCards, DownloadBlock...)
├── components/  Reusable UI primitives (Button, Tabs, CodeBlock...)
├── hooks/       React hooks (usePlatform, useInView...)
├── lib/         Framework-free helpers (platform detection...)
├── config/      Site, navigation and download-matrix config
├── styles/      Design tokens and global styles
├── assets/      Images and media
├── test/        Test setup
└── main.tsx     Entry point
```

The `@/` import alias points to `src/`.

## Conventions

- One commit per plan step, using [Conventional Commits](https://www.conventionalcommits.org) (`feat:`, `style:`, `chore:`, `test:`, `docs:`).
- `npm run build`, `npm run lint` and `npm test` must pass before every commit.
