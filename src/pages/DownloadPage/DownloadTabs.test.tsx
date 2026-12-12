import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, useLocation } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { findDownload, formatLabels } from '@/config/downloads';
import { resetPlatformCache } from '@/hooks/usePlatform';
import { DownloadPage } from './DownloadPage';

function Hash() {
  return <output data-testid="hash">{useLocation().hash}</output>;
}

/** Renders /download as a visitor on the given browser would see it. */
async function visit(path: string, userAgent: string, search = '') {
  vi.stubGlobal('navigator', { userAgent, platform: '', language: 'en-US' });
  window.history.replaceState(null, '', `/download${search}`);
  render(
    <MemoryRouter initialEntries={[path]}>
      <DownloadPage showcase={false} />
      <Hash />
    </MemoryRouter>,
  );
  await act(async () => {});
}

const WINDOWS_UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131 Safari/537.36';
const LINUX_UA = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/131 Safari/537.36';

const selectedTab = () => screen.getByRole('tab', { selected: true });
const visiblePanel = () => screen.getByRole('tabpanel');

afterEach(() => {
  vi.unstubAllGlobals();
  resetPlatformCache();
  window.history.replaceState(null, '', '/');
});

describe('download page tabs', () => {
  it('opens on the detected OS', async () => {
    await visit('/download', LINUX_UA);
    expect(selectedTab()).toHaveTextContent('Linux');
    expect(within(visiblePanel()).getByRole('heading', { level: 2 })).toHaveTextContent(
      'MultiGravity for Linux',
    );
  });

  it('lets the hash choose the OS over detection', async () => {
    await visit('/download#mac', WINDOWS_UA);
    expect(selectedTab()).toHaveTextContent('macOS');
  });

  it('ignores an unknown hash', async () => {
    await visit('/download#beos', WINDOWS_UA);
    expect(selectedTab()).toHaveTextContent('Windows');
  });

  it('switches panels and writes the hash', async () => {
    await visit('/download', WINDOWS_UA);
    const user = userEvent.setup();
    await user.click(screen.getByRole('tab', { name: 'Linux' }));
    expect(selectedTab()).toHaveTextContent('Linux');
    expect(screen.getByTestId('hash')).toHaveTextContent('#linux');
    expect(within(visiblePanel()).getByRole('region', { name: 'AppImage' })).toBeInTheDocument();
  });

  it('moves with the arrow keys', async () => {
    await visit('/download#mac', WINDOWS_UA);
    const user = userEvent.setup();
    selectedTab().focus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByTestId('hash')).toHaveTextContent('#windows');
  });
});

describe('recommended build', () => {
  const recommendedCard = () =>
    visiblePanel().querySelector('[data-recommended]') as HTMLElement | null;

  it('highlights the matching build, but only as a likely match when the chip is a guess', async () => {
    // Windows user agents always say x64, even on ARM, so the pick is not certain.
    await visit('/download', WINDOWS_UA);
    const exe = findDownload('windows', 'x64', 'exe')!;
    const card = recommendedCard()!;
    expect(within(card).getByRole('heading', { name: exe.archLabel })).toBeInTheDocument();
    expect(card).toHaveTextContent('Most likely for your device');
  });

  it('is certain when the architecture is given', async () => {
    await visit('/download', WINDOWS_UA, '?os=windows&arch=arm64');
    const exe = findDownload('windows', 'arm64', 'exe')!;
    const card = recommendedCard()!;
    expect(within(card).getByRole('heading', { name: exe.archLabel })).toBeInTheDocument();
    expect(card).toHaveTextContent('Recommended for your device');
    expect(
      within(card).getByRole('link', { name: `${exe.label}, ${formatLabels[exe.format]}` }),
    ).toBeInTheDocument();
  });

  it('marks nothing on another OS’s tab', async () => {
    await visit('/download#linux', WINDOWS_UA);
    expect(recommendedCard()).toBeNull();
  });
});

describe('screen reader labels', () => {
  it('hides the OS icons and gives each Linux build a distinct link name', async () => {
    await visit('/download#linux', LINUX_UA);
    for (const tab of screen.getAllByRole('tab')) {
      // The tab's name is its text only: the icon adds nothing.
      expect(tab).toHaveAccessibleName(tab.textContent!.trim());
      expect(tab.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
    }
    const names = within(visiblePanel())
      .getAllByRole('link', { name: /^Download for/ })
      .map((link) => link.getAttribute('aria-label'));
    expect(new Set(names).size).toBe(names.length);
    expect(names).toContain('Download for x64, AppImage');
    expect(names).toContain('Download for x64, Debian package (.deb)');
  });
});
