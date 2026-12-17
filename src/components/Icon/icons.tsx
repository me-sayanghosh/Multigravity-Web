import type { ReactElement } from 'react';
import { siApple, siGithub, siLinux, siX, siYoutube } from 'simple-icons';

/**
 * Icon artwork. Each entry is the inside of a 24×24 SVG.
 *   stroke icons: drawn with currentColor strokes (UI glyphs)
 *   fill icons:   solid currentColor shapes (brand and OS marks)
 * Brand paths come from Simple Icons (CC0). The Windows mark is drawn here
 * because Simple Icons does not ship it.
 */
export type IconDefinition = {
  kind: 'stroke' | 'fill';
  body: ReactElement;
};

const stroke = (body: ReactElement): IconDefinition => ({ kind: 'stroke', body });
const fill = (body: ReactElement): IconDefinition => ({ kind: 'fill', body });

export const icons = {
  // UI glyphs
  download: stroke(
    <>
      <path d="M12 4v11" />
      <path d="m7 10 5 5 5-5" />
      <path d="M5 20h14" />
    </>,
  ),
  'arrow-right': stroke(
    <>
      <path d="M5 12h14" />
      <path d="m13 6 6 6-6 6" />
    </>,
  ),
  'arrow-up-right': stroke(
    <>
      <path d="M7 17 17 7" />
      <path d="M8 7h9v9" />
    </>,
  ),
  'chevron-down': stroke(<path d="m6 9 6 6 6-6" />),
  'chevron-right': stroke(<path d="m9 6 6 6-6 6" />),
  copy: stroke(
    <>
      <rect x="9" y="9" width="11" height="11" rx="2" />
      <path d="M5 15V6a2 2 0 0 1 2-2h8" />
    </>,
  ),
  check: stroke(<path d="m5 12.5 4.5 4.5L19 7.5" />),
  play: fill(
    <path d="M8 5.14v13.72a1 1 0 0 0 1.53.85l10.6-6.86a1 1 0 0 0 0-1.7L9.53 4.29A1 1 0 0 0 8 5.14Z" />,
  ),
  pause: fill(
    <path d="M7 5.5A1.5 1.5 0 0 1 8.5 4h1A1.5 1.5 0 0 1 11 5.5v13A1.5 1.5 0 0 1 9.5 20h-1A1.5 1.5 0 0 1 7 18.5zm6 0A1.5 1.5 0 0 1 14.5 4h1A1.5 1.5 0 0 1 17 5.5v13a1.5 1.5 0 0 1-1.5 1.5h-1a1.5 1.5 0 0 1-1.5-1.5z" />,
  ),
  menu: stroke(
    <>
      <path d="M4 8h16" />
      <path d="M4 16h16" />
    </>,
  ),
  close: stroke(
    <>
      <path d="M6 6l12 12" />
      <path d="M18 6 6 18" />
    </>,
  ),
  terminal: stroke(
    <>
      <rect x="3" y="4" width="18" height="16" rx="2.5" />
      <path d="m7.5 9.5 3 2.5-3 2.5" />
      <path d="M13 15h4" />
    </>,
  ),
  shield: stroke(
    <>
      <path d="M12 3 5 6v5.5c0 4.2 2.9 8 7 9.5 4.1-1.5 7-5.3 7-9.5V6l-7-3Z" />
      <path d="m9 12 2 2 4-4" />
    </>,
  ),
  lock: stroke(
    <>
      <rect x="5" y="10.5" width="14" height="10" rx="2" />
      <path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" />
    </>,
  ),
  branch: stroke(
    <>
      <circle cx="6" cy="5.5" r="2" />
      <circle cx="6" cy="18.5" r="2" />
      <circle cx="18" cy="8" r="2" />
      <path d="M6 7.5v9" />
      <path d="M18 10c0 4-6 3-11.2 7" />
    </>,
  ),
  'check-circle': stroke(
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="m8 12.3 2.8 2.7 5.2-5.5" />
    </>,
  ),
  cube: stroke(
    <>
      <path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z" />
      <path d="m4 7.5 8 4.5 8-4.5" />
      <path d="M12 12v9" />
    </>,
  ),
  merge: stroke(
    <>
      <path d="M12 4v8.5" />
      <path d="m8 7.5 4-4 4 4" />
      <path d="M12 12.5 5 20" />
      <path d="m12 12.5 7 7.5" />
    </>,
  ),
  commit: stroke(
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M2.5 12H8" />
      <path d="M16 12h5.5" />
    </>,
  ),
  code: stroke(
    <>
      <path d="m8.5 6.5-5.5 5.5 5.5 5.5" />
      <path d="m15.5 6.5 5.5 5.5-5.5 5.5" />
    </>,
  ),
  nodes: stroke(
    <>
      <circle cx="12" cy="5" r="2" />
      <circle cx="5" cy="18.5" r="2" />
      <circle cx="19" cy="18.5" r="2" />
      <path d="M12 7v5.5" />
      <path d="m6.4 17 5.6-4.5 5.6 4.5" />
    </>,
  ),
  command: stroke(
    <path d="M9 9V6a3 3 0 1 0-3 3h12a3 3 0 1 0-3-3v12a3 3 0 1 0 3-3H6a3 3 0 1 0 3 3V9Z" />,
  ),
  sparkle: fill(<path d="M12 2c1 6 4 9 10 10-6 1-9 4-10 10-1-6-4-9-10-10 6-1 9-4 10-10Z" />),
  search: stroke(
    <>
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="m15.5 15.5 5 5" />
    </>,
  ),
  folder: stroke(
    <path d="M3 7a2 2 0 0 1 2-2h4.5l2 2.5H19a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z" />,
  ),
  enter: stroke(
    <>
      <path d="M20 6v7H4" />
      <path d="m8.5 8.5-4.5 4.5 4.5 4.5" />
    </>,
  ),
  wand: stroke(
    <>
      <path d="m4 20 11-11" />
      <path d="M17.5 3v5" />
      <path d="M15 5.5h5" />
      <path d="M19.5 13v3" />
      <path d="M18 14.5h3" />
      <path d="M8.5 4v3" />
      <path d="M7 5.5h3" />
    </>,
  ),

  // OS and brand marks
  apple: fill(<path d={siApple.path} />),
  windows: fill(
    <path d="M3 5.4 10.4 4.4v7.1H3V5.4Zm0 13.2 7.4 1v-7H3v6Zm8.2 1.1L21 21v-8.4h-9.8v7.1Zm0-15.4v7.2H21V3l-9.8 1.3Z" />,
  ),
  linux: fill(<path d={siLinux.path} />),
  github: fill(<path d={siGithub.path} />),
  x: fill(<path d={siX.path} />),
  youtube: fill(<path d={siYoutube.path} />),
} satisfies Record<string, IconDefinition>;

export type IconName = keyof typeof icons;
