import { describe, expect, it } from 'vitest';
import {
  archFromClientHints,
  archFromUserAgent,
  archFromWebGLRenderer,
  detectArch,
  detectOS,
  type NavigatorLike,
} from './detectPlatform';

const UA = {
  macChrome:
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  macSafari:
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Safari/605.1.15',
  macFirefox: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 14.7; rv:132.0) Gecko/20100101 Firefox/132.0',
  winChrome:
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  winEdge:
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36 Edg/131.0.0.0',
  winFirefox: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:132.0) Gecko/20100101 Firefox/132.0',
  linuxChrome:
    'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  linuxFirefoxArm: 'Mozilla/5.0 (X11; Linux aarch64; rv:132.0) Gecko/20100101 Firefox/132.0',
  ubuntuFirefox: 'Mozilla/5.0 (X11; Ubuntu; Linux x86_64; rv:132.0) Gecko/20100101 Firefox/132.0',
  chromeOS:
    'Mozilla/5.0 (X11; CrOS x86_64 14541.0.0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  android:
    'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36',
  iPhone:
    'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1',
  iPadDesktopMode:
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Safari/605.1.15',
  unknown: 'SomeBot/1.0',
};

describe('detectOS', () => {
  it.each([
    ['Chrome on macOS', { userAgent: UA.macChrome, platform: 'MacIntel' }, 'mac'],
    ['Safari on macOS', { userAgent: UA.macSafari, platform: 'MacIntel' }, 'mac'],
    ['Firefox on macOS', { userAgent: UA.macFirefox, platform: 'MacIntel' }, 'mac'],
    ['Chrome on Windows', { userAgent: UA.winChrome, platform: 'Win32' }, 'windows'],
    ['Edge on Windows', { userAgent: UA.winEdge, platform: 'Win32' }, 'windows'],
    ['Firefox on Windows', { userAgent: UA.winFirefox, platform: 'Win32' }, 'windows'],
    ['Chrome on Linux', { userAgent: UA.linuxChrome, platform: 'Linux x86_64' }, 'linux'],
    ['Firefox on Linux ARM', { userAgent: UA.linuxFirefoxArm, platform: 'Linux aarch64' }, 'linux'],
    ['Firefox on Ubuntu', { userAgent: UA.ubuntuFirefox, platform: 'Linux x86_64' }, 'linux'],
  ] as [string, NavigatorLike, string][])('%s → %s', (_name, nav, os) => {
    expect(detectOS(nav)).toEqual({ os, mobile: false });
  });

  it.each([
    ['Android phone', { userAgent: UA.android, platform: 'Linux armv8l' }],
    ['iPhone', { userAgent: UA.iPhone, platform: 'iPhone' }],
    [
      'iPad in desktop mode',
      { userAgent: UA.iPadDesktopMode, platform: 'MacIntel', maxTouchPoints: 5 },
    ],
  ] as [string, NavigatorLike][])('%s is mobile with no desktop OS', (_name, nav) => {
    expect(detectOS(nav)).toEqual({ os: null, mobile: true });
  });

  it('gives ChromeOS no desktop OS (there is no ChromeOS build)', () => {
    expect(detectOS({ userAgent: UA.chromeOS })).toEqual({ os: null, mobile: false });
  });

  it('returns null for an unrecognised agent', () => {
    expect(detectOS({ userAgent: UA.unknown })).toEqual({ os: null, mobile: false });
  });

  it('prefers Client Hints over the UA string', () => {
    const nav: NavigatorLike = {
      userAgent: UA.linuxChrome,
      userAgentData: { platform: 'Windows', mobile: false },
    };
    expect(detectOS(nav).os).toBe('windows');
  });

  it('treats a Client Hints mobile flag as mobile', () => {
    const nav: NavigatorLike = {
      userAgent: UA.linuxChrome,
      userAgentData: { platform: 'Android', mobile: true },
    };
    expect(detectOS(nav).mobile).toBe(true);
  });
});

describe('archFromUserAgent', () => {
  it('never trusts the UA on macOS (it always says Intel)', () => {
    expect(archFromUserAgent({ userAgent: UA.macChrome }, 'mac').arch).toBeNull();
  });

  it('trusts Linux arch tokens', () => {
    expect(archFromUserAgent({ userAgent: UA.linuxFirefoxArm }, 'linux')).toMatchObject({
      arch: 'arm64',
      confident: true,
    });
    expect(archFromUserAgent({ userAgent: UA.linuxChrome }, 'linux')).toMatchObject({
      arch: 'x64',
      confident: true,
    });
  });

  it('treats Windows x64 as a guess (ARM PCs report x64 too)', () => {
    expect(archFromUserAgent({ userAgent: UA.winChrome }, 'windows')).toMatchObject({
      arch: 'x64',
      confident: false,
    });
  });
});

describe('archFromClientHints', () => {
  const withHints = (values: { architecture?: string; bitness?: string }) => ({
    userAgent: UA.winChrome,
    userAgentData: { getHighEntropyValues: () => Promise.resolve(values) },
  });

  it('maps arm to arm64 and 64-bit x86 to x64', async () => {
    await expect(archFromClientHints(withHints({ architecture: 'arm' }))).resolves.toMatchObject({
      arch: 'arm64',
      confident: true,
    });
    await expect(
      archFromClientHints(withHints({ architecture: 'x86', bitness: '64' })),
    ).resolves.toMatchObject({ arch: 'x64' });
  });

  it('ignores 32-bit x86, which has no build', async () => {
    await expect(
      archFromClientHints(withHints({ architecture: 'x86', bitness: '32' })),
    ).resolves.toMatchObject({ arch: null });
  });

  it('survives hints being blocked', async () => {
    const nav = {
      userAgent: UA.winChrome,
      userAgentData: { getHighEntropyValues: () => Promise.reject(new Error('blocked')) },
    };
    await expect(archFromClientHints(nav)).resolves.toMatchObject({ arch: null });
  });
});

describe('archFromWebGLRenderer', () => {
  it.each([
    ['Apple M1', 'arm64'],
    ['Apple M3 Pro', 'arm64'],
    ['ANGLE (Apple, ANGLE Metal Renderer: Apple M2 Max, Unspecified Version)', 'arm64'],
    ['Intel(R) Iris(TM) Plus Graphics 655', 'x64'],
    ['AMD Radeon Pro 5500M OpenGL Engine', 'x64'],
    ['Apple GPU', null],
    ['', null],
  ])('%s → %s', (renderer, arch) => {
    expect(archFromWebGLRenderer(renderer).arch).toBe(arch);
  });
});

describe('detectArch', () => {
  it('uses the Mac heuristic when Client Hints are missing', async () => {
    const result = await detectArch({ userAgent: UA.macSafari }, 'mac', () =>
      archFromWebGLRenderer('Apple M2'),
    );
    expect(result).toMatchObject({ arch: 'arm64', source: 'webgl' });
  });

  it('prefers Client Hints over the Mac heuristic', async () => {
    const nav = {
      userAgent: UA.macChrome,
      userAgentData: {
        getHighEntropyValues: () => Promise.resolve({ architecture: 'x86', bitness: '64' }),
      },
    };
    const result = await detectArch(nav, 'mac', () => archFromWebGLRenderer('Apple M2'));
    expect(result).toMatchObject({ arch: 'x64', source: 'client-hints' });
  });

  it('returns unknown with no OS', async () => {
    await expect(detectArch({ userAgent: UA.android }, null)).resolves.toMatchObject({
      arch: null,
    });
  });
});
