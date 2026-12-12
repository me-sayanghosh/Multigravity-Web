import { render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { DownloadCta } from './DownloadCta';

const renderCta = (ui: ReactNode) => render(<MemoryRouter>{ui}</MemoryRouter>);

describe('DownloadCta', () => {
  it('links to the download page with a plain label when the OS is unknown', () => {
    renderCta(<DownloadCta />);
    expect(screen.getByRole('link', { name: 'Download' })).toHaveAttribute('href', '/download');
  });

  it('names the OS and deep-links to its tab when known', () => {
    renderCta(<DownloadCta os="linux" />);
    expect(screen.getByRole('link', { name: 'Download for Linux' })).toHaveAttribute(
      'href',
      '/download#linux',
    );
  });

  it('keeps the full accessible name in compact mode', () => {
    renderCta(<DownloadCta os="mac" compact />);
    expect(screen.getByRole('link', { name: 'Download for macOS' })).toBeInTheDocument();
  });
});
