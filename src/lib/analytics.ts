import { analytics } from '@/config/analytics';
import type { DownloadAsset } from '@/config/downloads';

/**
 * Everything the site ever reports, and nothing else: which build was chosen.
 * No identifier, cookie, storage, referrer, path, user agent or timestamp is
 * added by the page (the server sees an IP address, as for any request, and
 * should not keep it).
 */
export type DownloadEvent = {
  event: 'download';
  /** Asset id, e.g. "mac-arm64-dmg". */
  build: string;
  os: DownloadAsset['os'];
  arch: DownloadAsset['arch'];
  format: DownloadAsset['format'];
  version: string;
};

type Signals = {
  doNotTrack?: string | null;
  globalPrivacyControl?: boolean;
};

/** True when the visitor has asked not to be measured (DNT or GPC). */
export function optedOut(signals: Signals = readSignals()): boolean {
  return (
    signals.globalPrivacyControl === true ||
    signals.doNotTrack === '1' ||
    signals.doNotTrack === 'yes'
  );
}

function readSignals(): Signals {
  if (typeof navigator === 'undefined') return {};
  return {
    doNotTrack: navigator.doNotTrack,
    globalPrivacyControl: (navigator as Navigator & { globalPrivacyControl?: boolean })
      .globalPrivacyControl,
  };
}

/**
 * Reports a download click. A no-op unless an endpoint is configured and the
 * visitor has not opted out. Fire-and-forget: it never delays or breaks the
 * download, and failures are ignored.
 */
export function trackDownload(
  asset: DownloadAsset,
  version: string,
  endpoint: string | null = analytics.endpoint,
): boolean {
  if (!endpoint || optedOut()) return false;
  const body: DownloadEvent = {
    event: 'download',
    build: asset.id,
    os: asset.os,
    arch: asset.arch,
    format: asset.format,
    version,
  };
  const payload = JSON.stringify(body);
  try {
    // sendBeacon survives the navigation a download link may cause. A Blob
    // keeps the content type JSON, and credentials are never attached.
    const sent =
      typeof navigator.sendBeacon === 'function' &&
      navigator.sendBeacon(endpoint, new Blob([payload], { type: 'application/json' }));
    if (!sent) {
      void fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: payload,
        credentials: 'omit',
        referrerPolicy: 'no-referrer',
        keepalive: true,
      }).catch(() => undefined);
    }
    return true;
  } catch {
    return false;
  }
}
