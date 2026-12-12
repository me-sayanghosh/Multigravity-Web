import type { OS } from '@/config/downloads';

/**
 * The parts of `navigator` that platform detection reads. Passing them in
 * (instead of reading `navigator` directly) keeps the functions pure and
 * easy to test with a table of real user-agent strings.
 */
export type NavigatorLike = {
  userAgent: string;
  /** Deprecated but still widely populated, e.g. "MacIntel", "Win32", "Linux x86_64". */
  platform?: string;
  maxTouchPoints?: number;
  /** User-Agent Client Hints (Chromium browsers only). */
  userAgentData?: {
    platform?: string;
    mobile?: boolean;
  };
};

export type OSDetection = {
  /** Desktop OS we have builds for, or null (phones, tablets, ChromeOS, unknown). */
  os: OS | null;
  /** True on phones and tablets, where there is nothing to install. */
  mobile: boolean;
};

/** Which desktop OS the visitor is on. Prefers Client Hints, falls back to the UA string. */
export function detectOS(nav: NavigatorLike): OSDetection {
  const ua = nav.userAgent;
  const hintPlatform = nav.userAgentData?.platform?.toLowerCase() ?? '';
  const legacyPlatform = nav.platform?.toLowerCase() ?? '';

  // Phones and tablets first. iPadOS 13+ claims to be a Mac, but Macs have no touch screen.
  const iPadAsMac = /macintosh/i.test(ua) && (nav.maxTouchPoints ?? 0) > 1;
  const mobile =
    nav.userAgentData?.mobile === true ||
    iPadAsMac ||
    /android|iphone|ipad|ipod|mobile/i.test(ua) ||
    hintPlatform === 'android' ||
    hintPlatform === 'ios';
  if (mobile) return { os: null, mobile: true };

  if (/cros/i.test(ua) || hintPlatform === 'chrome os' || hintPlatform === 'chromeos') {
    return { os: null, mobile: false };
  }

  if (
    hintPlatform === 'macos' ||
    /mac os x|macintosh/i.test(ua) ||
    legacyPlatform.startsWith('mac')
  ) {
    return { os: 'mac', mobile: false };
  }
  if (
    hintPlatform === 'windows' ||
    /windows nt|win64|win32/i.test(ua) ||
    legacyPlatform.startsWith('win')
  ) {
    return { os: 'windows', mobile: false };
  }
  if (
    hintPlatform === 'linux' ||
    /linux|x11|ubuntu|fedora/i.test(ua) ||
    legacyPlatform.startsWith('linux')
  ) {
    return { os: 'linux', mobile: false };
  }
  return { os: null, mobile: false };
}
