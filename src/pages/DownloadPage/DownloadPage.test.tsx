import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { downloadsFor, formatLabels } from '@/config/downloads';
import { latestRelease } from '@/config/releases';
import { resetPlatformCache } from '@/hooks/usePlatform';
import { prerequisites } from '@/content/prerequisites';
import { DownloadPage } from './DownloadPage';

function renderDownload(path = '/download', showcase = false) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <DownloadPage showcase={showcase} />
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

  it('shows a thank-you after a download starts', () => {
    renderDownload('/download#linux');
    const deb = downloadsFor('linux').find((d) => d.format === 'deb')!;
    fireEvent.click(
      screen.getByRole('link', { name: `${deb.label}, ${formatLabels[deb.format]}` }),
    );
    expect(screen.getByText(/Thanks for downloading/).closest('[role="status"]')).toHaveTextContent(
      'Linux, x64',
    );
  });

  it('in showcase mode, says the files are not published and stays on the page', () => {
    renderDownload('/download#mac', true);
    expect(screen.getByText(/has not been published yet/)).toBeInTheDocument();
    const [asset] = downloadsFor('mac');
    const link = screen.getByRole('link', {
      name: `${asset!.label}, ${formatLabels[asset!.format]}`,
    });
    const notPrevented = fireEvent.click(link);
    expect(notPrevented).toBe(false);
    expect(screen.getByText('Not published yet')).toBeInTheDocument();
  });

  it('hides the showcase note for a published release', () => {
    renderDownload();
    expect(screen.queryByText(/has not been published yet/)).not.toBeInTheDocument();
  });
});
