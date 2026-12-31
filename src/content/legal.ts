/**
 * Privacy and terms pages. These are drafts: they describe how the app and
 * this site actually behave (from the desktop docs and this codebase) but
 * have not been reviewed by a lawyer.
 */
export type LegalSection = { title: string; paragraphs: string[] };

export type LegalDocument = {
  title: string;
  /** Route of the page. */
  path: string;
  lead: string;
  /** ISO date of the last edit. */
  updated: string;
  sections: LegalSection[];
};

export const privacy: LegalDocument = {
  title: 'Privacy',
  path: '/privacy',
  lead: 'MultiGravity is built to keep your work on your own computer. This page explains what the app and this website do with data.',
  updated: '2026-12-16',
  sections: [
    {
      title: 'The desktop app',
      paragraphs: [
        'Your code, chats, diffs and usage history are stored on your computer. The app keeps a local database of account labels, profile folders, tasks and messages, never passwords or tokens.',
        'Each account signs in through Google’s own sign-in flow inside the Antigravity CLI. MultiGravity does not receive your Google password or tokens.',
        'The app collects no background analytics, and starts the CLI with its telemetry turned off. What Google receives when you use Antigravity is covered by Google’s own terms and privacy policy.',
        'If you buy MultiGravity Pro, Dodo Payments takes the payment and keeps your email address. To activate your license key and check it about once a day, the app sends this website the key, a scrambled code that stands for your computer, and a label with your system and the first characters of that code. The website passes the key and the label on to Dodo and stores none of it. The app sends nothing about your work.',
      ],
    },
    {
      title: 'This website',
      paragraphs: [
        'This site sets no cookies and does not follow you across sites. It uses Cloudflare Web Analytics to count visits and measure how fast pages load: the page address, the referring site, the browser, device type and country. It uses no cookies or fingerprints to recognise you. Fonts are served from this site.',
        'Your browser’s local storage remembers if you dismissed the announcement bar. Nothing else is stored.',
        'The service that hosts this site may keep standard server logs, such as IP addresses and the pages requested.',
      ],
    },
  ],
};

export const terms: LegalDocument = {
  title: 'Terms',
  path: '/terms',
  lead: 'What you agree to when you use MultiGravity.',
  updated: '2026-12-16',
  sections: [
    {
      title: 'Your Google accounts',
      paragraphs: [
        'MultiGravity runs the Antigravity CLI for accounts you own. Your use of Antigravity, including through MultiGravity, is subject to Google’s Antigravity terms of service, and you are responsible for complying with them.',
        'Use MultiGravity only with your own accounts. Do not share credentials or use accounts that belong to someone else.',
      ],
    },
    {
      title: 'Your agents',
      paragraphs: [
        'You are responsible for the tasks you give agents, the folders and permissions you grant, and reviewing changes before you apply them.',
      ],
    },
  ],
};
