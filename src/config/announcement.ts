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
  id: 'release-1.1.0',
  badge: 'New',
  text: 'MultiGravity 1.1.0 brings a redesigned composer with attachments and permission modes',
  linkLabel: 'See what’s new',
  href: '/releases',
};
