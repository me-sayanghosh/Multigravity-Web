import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { findDownload } from '@/config/downloads';
import { latestRelease } from '@/config/releases';
import { resetPlatformCache } from '@/hooks/usePlatform';
import { DownloadPage } from './DownloadPage';

const trackDownload = vi.hoisted(() => vi.fn());
vi.mock('@/lib/analytics', () => ({ trackDownload }));

afterEach(() => {
  vi.unstubAllGlobals();
  resetPlatformCache();
  trackDownload.mockClear();
});

describe('download clicks', () => {
  it('report the chosen build and release version', async () => {
    vi.stubGlobal('navigator', {
      userAgent: 'Mozilla/5.0 (Macintosh)',
      platform: '',
      language: 'en',
    });
    render(
      <MemoryRouter initialEntries={['/download#mac']}>
        <DownloadPage showcase />
      </MemoryRouter>,
    );
    await act(async () => {});
    const asset = findDownload('mac', 'arm64', 'dmg')!;
    await userEvent.setup().click(screen.getByRole('link', { name: /Download for Apple Silicon/ }));
    expect(trackDownload).toHaveBeenCalledExactlyOnceWith(asset, latestRelease.version);
  });
});
