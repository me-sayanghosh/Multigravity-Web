/**
 * Site-wide facts: name, copy used in metadata, and outbound links.
 * The source repository is private. Everything public (builds, release notes,
 * issues) is in the releases repository, so every link goes there.
 */
export const site = {
  name: 'MultiGravity',
  tagline: 'One command center for every agent.',
  description:
    'MultiGravity runs Antigravity agents in parallel, each in its own git worktree, and moves to your next account when one runs out of quota. One desktop app for macOS, Windows and Linux.',
  /** Canonical origin of the deployed site, without a trailing slash. */
  url: 'https://multigravity.space',
  locale: 'en',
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
