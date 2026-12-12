import { site } from './site';

export type NavLink = {
  label: string;
  /** Internal route ("/download") or absolute URL. */
  href: string;
  /** One-line description, shown in dropdown menus. */
  description?: string;
};

export type NavGroup = {
  label: string;
  links: NavLink[];
};

export type NavItem = NavLink | NavGroup;

export function isNavGroup(item: NavItem): item is NavGroup {
  return 'links' in item;
}

export function isExternal(href: string): boolean {
  return /^https?:\/\//.test(href);
}

/** Top navigation, left to right. */
export const mainNav: NavItem[] = [
  {
    label: 'Product',
    links: [
      {
        label: 'Overview',
        href: '/product',
        description: 'Parallel agents across all your accounts',
      },
      {
        label: 'Security',
        href: '/security',
        description: 'Isolated profiles and end-to-end encryption',
      },
      {
        label: 'Mobile companion',
        href: '/product#mobile',
        description: 'Approve and follow tasks from your phone',
      },
      { label: 'Download', href: '/download', description: 'macOS, Windows and Linux' },
    ],
  },
  { label: 'Use cases', href: '/use-cases' },
  {
    label: 'Resources',
    links: [
      { label: 'Docs', href: site.links.docs, description: 'Guides and protocol specs' },
      { label: 'Releases', href: '/releases', description: 'Changelog and older builds' },
      { label: 'GitHub', href: site.links.github, description: 'Source code and issues' },
    ],
  },
];

/** Footer link columns. */
export const footerNav: NavGroup[] = [
  {
    label: 'Product',
    links: [
      { label: 'Overview', href: '/product' },
      { label: 'Download', href: '/download' },
      { label: 'Security', href: '/security' },
      { label: 'Use cases', href: '/use-cases' },
    ],
  },
  {
    label: 'Resources',
    links: [
      { label: 'Docs', href: site.links.docs },
      { label: 'User guide', href: site.links.userGuide },
      { label: 'Releases', href: '/releases' },
      { label: 'Report an issue', href: site.links.issues },
    ],
  },
  {
    label: 'Legal',
    links: [
      { label: 'Privacy', href: '/privacy' },
      { label: 'Terms', href: '/terms' },
    ],
  },
];
