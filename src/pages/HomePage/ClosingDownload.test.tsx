import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { resetPlatformCache } from '@/hooks/usePlatform';
import { ClosingDownload } from './ClosingDownload';

const MAC_UA =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Safari/605.1.15';
const ANDROID_UA =
  'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36';

function renderAs(userAgent: string) {
  vi.stubGlobal('navigator', { userAgent, platform: '' });
  return render(
    <MemoryRouter>
      <ClosingDownload />
    </MemoryRouter>,
  );
}

afterEach(() => {
  vi.unstubAllGlobals();
  resetPlatformCache();
});

describe('ClosingDownload', () => {
  it('leads with the recommended build for the visitor’s OS', () => {
    renderAs(MAC_UA);
    const links = within(screen.getByRole('region')).getAllByRole('link');
    expect(links[0]).toHaveTextContent('Download for Apple Silicon');
    expect(links[0]).toHaveAttribute('href', '/download#mac');
    expect(screen.getByRole('link', { name: 'Windows' })).toHaveAttribute(
      'href',
      '/download#windows',
    );
    expect(screen.getByRole('link', { name: 'Linux' })).toHaveAttribute('href', '/download#linux');
  });

  it('offers every OS equally when the OS is unknown', () => {
    renderAs(ANDROID_UA);
    for (const name of ['macOS', 'Windows', 'Linux']) {
      expect(screen.getByRole('link', { name: `Download for ${name}` })).toBeInTheDocument();
    }
  });
});
