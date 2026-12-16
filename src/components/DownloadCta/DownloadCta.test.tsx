import { fireEvent, render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import { InstallDialogProvider } from '@/components/InstallDialog';
import { DownloadCta } from './DownloadCta';

const renderCta = (ui: ReactNode) =>
  render(
    <MemoryRouter>
      <InstallDialogProvider>{ui}</InstallDialogProvider>
    </MemoryRouter>,
  );

describe('DownloadCta', () => {
  it('has a plain label when the OS is unknown', () => {
    renderCta(<DownloadCta />);
    expect(screen.getByRole('button', { name: 'Download' })).toBeInTheDocument();
  });

  it('takes the visitor to the download section of the home page', () => {
    const scrollIntoView = vi.fn();
    Element.prototype.scrollIntoView = scrollIntoView;
    render(
      <MemoryRouter initialEntries={['/#download']}>
        <section id="download" />
        <DownloadCta os="linux" />
      </MemoryRouter>,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Download for Linux' }));
    expect(scrollIntoView).toHaveBeenCalled();
  });

  it('keeps the full accessible name in compact mode', () => {
    renderCta(<DownloadCta os="mac" compact />);
    expect(screen.getByRole('button', { name: 'Download for macOS' })).toBeInTheDocument();
  });
});
