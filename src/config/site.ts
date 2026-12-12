/**
 * Site-wide facts: name, copy used in metadata, and outbound links.
 * Links marked "placeholder" point at the repository named in the desktop
 * app's electron-builder.yml (publish: github multigravity/multigravity).
 */
export const site = {
  name: 'MultiGravity',
  tagline: 'One command center for every agent.',
  description:
    'MultiGravity runs parallel Antigravity agents across all of your own accounts, each in an isolated profile and git worktree, from one desktop app for macOS, Windows and Linux.',
  /** Canonical origin of the deployed site, without a trailing slash. */
  url: 'https://multigravity.app',
  locale: 'en',
  repo: {
    owner: 'multigravity',
    name: 'multigravity',
    url: 'https://github.com/multigravity/multigravity',
  },
  links: {
    github: 'https://github.com/multigravity/multigravity',
    docs: 'https://github.com/multigravity/multigravity/tree/main/docs',
    userGuide: 'https://github.com/multigravity/multigravity/blob/main/docs/USER_GUIDE.md',
    security: 'https://github.com/multigravity/multigravity/blob/main/docs/SECURITY.md',
    relayHosting: 'https://github.com/multigravity/multigravity/blob/main/docs/RELAY_HOSTING.md',
    issues: 'https://github.com/multigravity/multigravity/issues',
    releases: 'https://github.com/multigravity/multigravity/releases',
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
