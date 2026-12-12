import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import { downloads, formatLabels } from '@/config/downloads';
import { DownloadOption } from './DownloadOption';

const asset = downloads[0]!;

const renderOption = (props: Partial<Parameters<typeof DownloadOption>[0]> = {}) =>
  render(
    <MemoryRouter>
      <DownloadOption asset={asset} {...props} />
    </MemoryRouter>,
  );

describe('DownloadOption', () => {
  it('shows the build and links straight to the file', () => {
    renderOption();
    expect(screen.getByRole('heading', { name: asset.archLabel })).toBeInTheDocument();
    expect(screen.getByText(asset.fileName)).toBeInTheDocument();
    const link = screen.getByRole('link', {
      name: `${asset.label}, ${formatLabels[asset.format]}`,
    });
    expect(link).toHaveAttribute('href', asset.url);
    expect(link).toHaveAttribute('download', asset.fileName);
  });

  it('formats a known size', () => {
    render(
      <MemoryRouter>
        <DownloadOption asset={{ ...asset, size: 132_120_576 }} />
      </MemoryRouter>,
    );
    expect(screen.getByText('126 MB')).toBeInTheDocument();
  });

  it('reports the download', () => {
    const onDownload = vi.fn();
    renderOption({ onDownload });
    fireEvent.click(
      screen.getByRole('link', { name: `${asset.label}, ${formatLabels[asset.format]}` }),
    );
    expect(onDownload).toHaveBeenCalledWith(asset, expect.anything());
  });

  it('names each link by its build and package, with clean punctuation', () => {
    renderOption();
    expect(
      screen.getByRole('link', { name: `${asset.label}, ${formatLabels[asset.format]}` }),
    ).toHaveAccessibleName(`Download for Apple Silicon, Disk image (.dmg)`);
  });
});
