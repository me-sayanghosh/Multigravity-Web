import { afterEach, describe, expect, it, vi } from 'vitest';
import { findDownload } from '@/config/downloads';
import { analytics } from '@/config/analytics';
import { optedOut, trackDownload } from './analytics';

const asset = findDownload('linux', 'x64', 'AppImage')!;

function stubNavigator(extra: Record<string, unknown>) {
  const sendBeacon = vi.fn(() => true);
  vi.stubGlobal('navigator', { sendBeacon, ...extra });
  return sendBeacon;
}

afterEach(() => vi.unstubAllGlobals());

describe('analytics', () => {
  it('is off by default', () => {
    expect(analytics.endpoint).toBeNull();
    const sendBeacon = stubNavigator({});
    expect(trackDownload(asset, '1.1.0')).toBe(false);
    expect(sendBeacon).not.toHaveBeenCalled();
  });

  it('sends only the build, platform and version once an endpoint is set', async () => {
    const sendBeacon = stubNavigator({});
    expect(trackDownload(asset, '1.1.0', 'https://stats.example/e')).toBe(true);
    expect(sendBeacon).toHaveBeenCalledOnce();
    const [url, blob] = sendBeacon.mock.calls[0] as unknown as [string, Blob];
    expect(url).toBe('https://stats.example/e');
    expect(JSON.parse(await blob.text())).toEqual({
      event: 'download',
      build: asset.id,
      os: 'linux',
      arch: 'x64',
      format: 'AppImage',
      version: '1.1.0',
    });
  });

  it.each([
    ['Do Not Track', { doNotTrack: '1' }],
    ['Global Privacy Control', { globalPrivacyControl: true }],
  ])('sends nothing when %s is on', (_name, signal) => {
    const sendBeacon = stubNavigator(signal);
    const fetchSpy = vi.fn();
    vi.stubGlobal('fetch', fetchSpy);
    expect(trackDownload(asset, '1.1.0', 'https://stats.example/e')).toBe(false);
    expect(sendBeacon).not.toHaveBeenCalled();
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('falls back to a credential-free fetch when sendBeacon declines', () => {
    stubNavigator({ sendBeacon: vi.fn(() => false) });
    const fetchSpy = vi.fn(() => Promise.resolve(new Response()));
    vi.stubGlobal('fetch', fetchSpy);
    expect(trackDownload(asset, '1.1.0', 'https://stats.example/e')).toBe(true);
    expect(fetchSpy).toHaveBeenCalledWith(
      'https://stats.example/e',
      expect.objectContaining({ credentials: 'omit', referrerPolicy: 'no-referrer' }),
    );
  });

  it('treats only an explicit opt-out as one', () => {
    expect(optedOut({})).toBe(false);
    expect(optedOut({ doNotTrack: '0' })).toBe(false);
    expect(optedOut({ doNotTrack: 'yes' })).toBe(true);
  });
});
