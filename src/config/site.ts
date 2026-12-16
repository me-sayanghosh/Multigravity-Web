/**
 * Site-wide facts: name, copy used in metadata, and outbound links.
 * The source repository is private. Everything public (builds, release notes,
 * issues) is in the releases repository, so every link goes there.
 */
export const site = {
  name: 'MultiGravity',
  tagline: 'One command center for every agent.',
  description:
    'Run Antigravity agents in parallel, each in its own git worktree, and move to your next account when quota runs out. Desktop app for macOS, Windows and Linux.',
  /** Canonical origin of the deployed site, without a trailing slash. */
  url: 'https://multigravity.space',
  locale: 'en',
  /** What search engines read; the per-page parts are in config/seo.ts. */
  seo: {
    /** Title of the home page: the name and what it does, in about 60 characters. */
    homeTitle: 'MultiGravity: Parallel Antigravity Agents, Multiple Accounts',
    /** Searches the whole site answers. Only what the app really does. */
    keywords: [
      'MultiGravity',
      'Antigravity',
      'Google Antigravity',
      'Antigravity CLI',
      'Antigravity agents',
      'multiple Antigravity accounts',
      'Antigravity quota limit',
      'parallel AI coding agents',
      'AI agent orchestration',
      'git worktree',
      'AI coding agent desktop app',
    ],
    /** Shown in the structured data of the app. Each is on the site. */
    features: [
      'Run Antigravity agents in parallel',
      'A git worktree for every task',
      'Continue on your next Google account when one runs out of quota',
      'Diff review and approvals before changes reach your checkout',
      'Task queues and automations',
      'Isolated profile folder for every account',
    ],
    /**
     * Search Console and Bing Webmaster verification tokens. Paste the token
     * from the tag they show; it is added to every page when the site is built.
     */
    verification: { google: null as string | null, bing: null as string | null },
  },
  repo: {
    owner: 'me-sayanghosh',
    name: 'multigravity-releases',
    url: 'https://github.com/me-sayanghosh/multigravity-releases',
  },
  links: {
    github: 'https://github.com/me-sayanghosh/multigravity-releases',
    issues: 'https://github.com/me-sayanghosh/multigravity-releases/issues',
    releases: 'https://github.com/me-sayanghosh/multigravity-releases/releases',
    antigravityCli: 'https://antigravity.google/download',
  },
  /** Social profiles. Left empty until real accounts exist, so nothing links to a stranger. */
  social: {
    x: null as string | null,
    linkedin: null as string | null,
    youtube: null as string | null,
  },
  /** Shown in the footer: MultiGravity is independent of the engine it drives. */
  disclaimer:
    'MultiGravity is an independent project. It is not affiliated with or endorsed by Google. Antigravity is a trademark of Google LLC.',
} as const;

export type Site = typeof site;
