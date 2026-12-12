import type { Arch, OS } from '@/config/downloads';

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
    /** High-entropy hints such as architecture and bitness (Chromium, async). */
    getHighEntropyValues?: (
      hints: string[],
    ) => Promise<{ architecture?: string; bitness?: string; platform?: string }>;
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

export type ArchDetection = {
  arch: Arch | null;
  /** False when the answer is a best guess, so the UI should also offer the other build. */
  confident: boolean;
  source: 'client-hints' | 'webgl' | 'user-agent' | 'none';
};

const UNKNOWN_ARCH: ArchDetection = { arch: null, confident: false, source: 'none' };

/**
 * Architecture from the UA string. Weak evidence: macOS always says "Intel",
 * and Windows on ARM browsers usually report x64, so only Linux tokens and an
 * explicit ARM token are trusted.
 */
export function archFromUserAgent(nav: NavigatorLike, os: OS | null): ArchDetection {
  const text = `${nav.userAgent} ${nav.platform ?? ''}`;
  if (os === 'mac') return UNKNOWN_ARCH;
  if (/aarch64|arm64|armv8/i.test(text)) {
    return { arch: 'arm64', confident: true, source: 'user-agent' };
  }
  if (/x86_64|amd64|x64|win64|wow64/i.test(text)) {
    return { arch: 'x64', confident: os === 'linux', source: 'user-agent' };
  }
  return UNKNOWN_ARCH;
}

/** Architecture from User-Agent Client Hints (Chromium on desktop). Reliable when present. */
export async function archFromClientHints(nav: NavigatorLike): Promise<ArchDetection> {
  const getValues = nav.userAgentData?.getHighEntropyValues;
  if (!getValues) return UNKNOWN_ARCH;
  try {
    const { architecture = '', bitness = '' } = await getValues.call(nav.userAgentData, [
      'architecture',
      'bitness',
    ]);
    if (architecture === 'arm') return { arch: 'arm64', confident: true, source: 'client-hints' };
    if (architecture === 'x86' && bitness !== '32') {
      return { arch: 'x64', confident: true, source: 'client-hints' };
    }
  } catch {
    // Hints can be blocked by permissions policy; fall through to other signals.
  }
  return UNKNOWN_ARCH;
}

/**
 * Apple Silicon heuristic from a WebGL renderer string.
 *   "Apple M1", "Apple M3 Pro", "ANGLE (Apple, Apple M2 …)"  → arm64
 *   "Intel Iris …", "AMD Radeon Pro …", "NVIDIA …"          → x64
 *   "Apple GPU" (Safari masks the real name on every Mac)    → unknown
 * Unknown means the download page shows both Mac builds side by side.
 */
export function archFromWebGLRenderer(renderer: string | null | undefined): ArchDetection {
  if (!renderer) return UNKNOWN_ARCH;
  if (/apple m\d/i.test(renderer)) return { arch: 'arm64', confident: true, source: 'webgl' };
  if (/intel|amd|radeon|nvidia|geforce/i.test(renderer)) {
    return { arch: 'x64', confident: true, source: 'webgl' };
  }
  return UNKNOWN_ARCH;
}

/** Reads the GPU renderer name from a throwaway WebGL context, or null if unavailable. */
export function readWebGLRenderer(): string | null {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl') ?? canvas.getContext('experimental-webgl');
    if (!gl || !(gl instanceof WebGLRenderingContext)) return null;
    const debug = gl.getExtension('WEBGL_debug_renderer_info');
    const renderer = gl.getParameter(debug ? debug.UNMASKED_RENDERER_WEBGL : gl.RENDERER);
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return typeof renderer === 'string' ? renderer : null;
  } catch {
    return null;
  }
}

/** The Mac heuristic used in the browser: WebGL renderer → architecture. */
export function archFromMac(): ArchDetection {
  return archFromWebGLRenderer(readWebGLRenderer());
}

/**
 * Detects the CPU architecture, strongest evidence first:
 *   1. Client Hints (Chromium)
 *   2. platform-specific heuristics (see archFromMac)
 *   3. UA string tokens
 */
export async function detectArch(
  nav: NavigatorLike,
  os: OS | null,
  macHeuristic: () => ArchDetection = () => UNKNOWN_ARCH,
): Promise<ArchDetection> {
  if (!os) return UNKNOWN_ARCH;

  const hinted = await archFromClientHints(nav);
  if (hinted.arch) return hinted;

  if (os === 'mac') {
    const guessed = macHeuristic();
    if (guessed.arch) return guessed;
  }

  return archFromUserAgent(nav, os);
}
