import { renderHook, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { resetPlatformCache, usePlatform } from './usePlatform';

const LINUX_ARM_UA =
  'Mozilla/5.0 (X11; Linux aarch64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const WINDOWS_UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

function stubNavigator(nav: Partial<Navigator> & Record<string, unknown>) {
  vi.stubGlobal('navigator', { ...nav });
}

afterEach(() => {
  vi.unstubAllGlobals();
  resetPlatformCache();
});

describe('usePlatform', () => {
  it('answers from the UA string right away', () => {
    stubNavigator({ userAgent: LINUX_ARM_UA, platform: 'Linux aarch64' });
    const { result } = renderHook(() => usePlatform());
    expect(result.current.os).toBe('linux');
    expect(result.current.arch).toBe('arm64');
  });

  it('upgrades to Client Hints once they resolve', async () => {
    stubNavigator({
      userAgent: WINDOWS_UA,
      platform: 'Win32',
      userAgentData: {
        platform: 'Windows',
        mobile: false,
        getHighEntropyValues: () => Promise.resolve({ architecture: 'arm', bitness: '64' }),
      },
    });
    const { result } = renderHook(() => usePlatform());
    expect(result.current.arch).toBe('x64');
    expect(result.current.archConfident).toBe(false);

    await waitFor(() => expect(result.current.ready).toBe(true));
    expect(result.current).toMatchObject({
      os: 'windows',
      arch: 'arm64',
      archConfident: true,
      archSource: 'client-hints',
    });
  });
});
