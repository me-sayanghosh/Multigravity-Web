/**
 * The bar under the nav. Change `id` whenever the message changes, so people
 * who dismissed the previous one see the new one. Set to null to hide it.
 */
export type Announcement = {
  id: string;
  badge: string;
  text: string;
  linkLabel: string;
  href: string;
};

export const announcement: Announcement | null = {
  id: 'release-0.1.0',
  badge: 'New',
  text: 'MultiGravity 0.1.0 is here: the first public release, for macOS, Windows and Linux',
  linkLabel: 'See what’s new',
  href: '/releases',
};
