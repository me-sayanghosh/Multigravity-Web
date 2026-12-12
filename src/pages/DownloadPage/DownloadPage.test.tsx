import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { latestRelease } from '@/config/releases';
import { resetPlatformCache } from '@/hooks/usePlatform';
import { prerequisites } from '@/content/prerequisites';
import { DownloadPage } from './DownloadPage';

function renderDownload(path = '/download') {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <DownloadPage />
    </MemoryRouter>,
  );
}

afterEach(() => {
  vi.unstubAllGlobals();
  resetPlatformCache();
});

describe('DownloadPage', () => {
  it('names the page and the current version', () => {
    renderDownload();
    expect(screen.getByRole('heading', { level: 1, name: 'Download MultiGravity' })).toBeVisible();
    expect(screen.getByText(new RegExp(`Version ${latestRelease.version}`))).toBeInTheDocument();
  });

  it('links to previous releases', () => {
    renderDownload();
    expect(screen.getByRole('link', { name: 'View previous releases' })).toHaveAttribute(
      'href',
      '/releases',
    );
  });

  it('lists the prerequisites for every OS', () => {
    renderDownload();
    for (const item of prerequisites) {
      expect(screen.getByRole('heading', { level: 3, name: item.title })).toBeInTheDocument();
    }
  });

  it('explains that the phone companion is paired, not downloaded', () => {
    renderDownload();
    expect(
      screen.getByRole('heading', { level: 2, name: 'On your phone, nothing to install' }),
    ).toBeInTheDocument();
    expect(screen.getByText(/Pair Mobile Device/)).toBeInTheDocument();
  });
});
