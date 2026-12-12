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
  archSource: ArchDetection['source'] | 'override';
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

const OS_VALUES: readonly OS[] = ['mac', 'windows', 'linux'];
const ARCH_VALUES: readonly Arch[] = ['arm64', 'x64'];
const OS_ALIASES: Record<string, OS> = { macos: 'mac', osx: 'mac', win: 'windows' };

/**
 * Reads `?os=` and `?arch=` from a query string, e.g. `?os=linux&arch=arm64`.
 * Lets people share a link for a specific build and lets us test every
 * platform from one machine. Unrecognised values are ignored.
 */
export function platformOverride(search: string): { os?: OS; arch?: Arch } {
  const params = new URLSearchParams(search);
  const rawOs = params.get('os')?.toLowerCase() ?? '';
  const rawArch = params.get('arch')?.toLowerCase() ?? '';
  const os = OS_ALIASES[rawOs] ?? OS_VALUES.find((value) => value === rawOs);
  const arch =
    rawArch === 'aarch64' || rawArch === 'arm'
      ? 'arm64'
      : rawArch === 'amd64' || rawArch === 'x86_64'
        ? 'x64'
        : ARCH_VALUES.find((value) => value === rawArch);
  return { ...(os && { os }), ...(arch && { arch }) };
}

/** Applies a URL override on top of detection. An overridden arch counts as certain. */
export function applyOverride(platform: Platform, search: string): Platform {
  const override = platformOverride(search);
  if (!override.os && !override.arch) return platform;
  const osChanged = override.os !== undefined && override.os !== platform.os;
  return {
    ...platform,
    os: override.os ?? platform.os,
    mobile: override.os ? false : platform.mobile,
    // A detected arch belongs to the detected OS; drop it when the OS is overridden.
    arch: override.arch ?? (osChanged ? null : platform.arch),
    archConfident: override.arch ? true : osChanged ? false : platform.archConfident,
    archSource: override.arch ? 'override' : osChanged ? 'none' : platform.archSource,
  };
}

/**
 * The visitor's OS and CPU architecture.
 * `?os=` / `?arch=` in the URL override detection (see platformOverride).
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

  // Read on every render: route changes re-render the nav, so this stays current.
  const search = typeof window === 'undefined' ? '' : window.location.search;
  return applyOverride(platform, search);
}
