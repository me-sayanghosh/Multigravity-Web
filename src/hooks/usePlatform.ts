import { useEffect, useState } from 'react';
import type { Arch, OS } from '@/config/downloads';
import {
  archFromMac,
  archFromUserAgent,
  detectArch,
  detectOS,
  type ArchDetection,
  type NavigatorLike,
} from '@/lib/detectPlatform';

export type Platform = {
  os: OS | null;
  mobile: boolean;
  arch: Arch | null;
  /** False when the arch is a guess; show the other build as an alternative. */
  archConfident: boolean;
  archSource: ArchDetection['source'];
  /** True once the async checks (Client Hints, WebGL) have finished. */
  ready: boolean;
};

const SERVER_PLATFORM: Platform = {
  os: null,
  mobile: false,
  arch: null,
  archConfident: false,
  archSource: 'none',
  ready: false,
};

/** What can be known synchronously, from the UA string alone. */
function quickPlatform(nav: NavigatorLike): Platform {
  const { os, mobile } = detectOS(nav);
  const arch = archFromUserAgent(nav, os);
  return {
    os,
    mobile,
    arch: arch.arch,
    archConfident: arch.confident,
    archSource: arch.source,
    ready: false,
  };
}

/** Full detection, run once per page load and shared by every caller. */
let pending: Promise<Platform> | null = null;

function fullPlatform(nav: NavigatorLike): Promise<Platform> {
  pending ??= (async () => {
    const { os, mobile } = detectOS(nav);
    const arch = await detectArch(nav, os, archFromMac);
    return {
      os,
      mobile,
      arch: arch.arch,
      archConfident: arch.confident,
      archSource: arch.source,
      ready: true,
    };
  })();
  return pending;
}

/** Test helper: forget the cached detection. */
export function resetPlatformCache(): void {
  pending = null;
}

/**
 * The visitor's OS and CPU architecture.
 * Returns a quick UA-based answer on first render, then updates once the
 * slower checks finish. Safe without `window` (returns unknowns).
 */
export function usePlatform(): Platform {
  const [platform, setPlatform] = useState<Platform>(() =>
    typeof navigator === 'undefined' ? SERVER_PLATFORM : quickPlatform(navigator),
  );

  useEffect(() => {
    if (typeof navigator === 'undefined') return;
    let alive = true;
    void fullPlatform(navigator).then((result) => {
      if (alive) setPlatform(result);
    });
    return () => {
      alive = false;
    };
  }, []);

  return platform;
}
