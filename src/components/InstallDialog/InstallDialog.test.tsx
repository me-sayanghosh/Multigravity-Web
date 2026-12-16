import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { findDownload } from '@/config/downloads';
import { InstallDialog } from './InstallDialog';
import { DownloadOption } from '@/pages/DownloadPage/DownloadOption';

const mac = findDownload('mac', 'arm64')!;
const windows = findDownload('windows', 'x64')!;

describe('InstallDialog', () => {
  it('shows the curl command, the script link and the DMG fallback on macOS', () => {
    render(<InstallDialog asset={mac} onClose={() => {}} />);
    expect(screen.getByRole('dialog', { name: 'Install MultiGravity' })).toBeInTheDocument();
    expect(screen.getByText(/curl -fsSL .*install\.sh \| sh/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Read the script \(install\.sh\)/ })).toHaveAttribute(
      'href',
      expect.stringMatching(/\/install\.sh$/),
    );
    expect(screen.getByRole('link', { name: 'Download the .dmg instead' })).toHaveAttribute(
      'href',
      mac.url,
    );
  });

  it('uses the PowerShell command on Windows', () => {
    render(<InstallDialog asset={windows} onClose={() => {}} />);
    expect(screen.getByText(/install\.ps1 \| iex/)).toBeInTheDocument();
  });

  it('closes on Escape and on the close button', () => {
    const onClose = vi.fn();
    render(<InstallDialog asset={mac} onClose={onClose} />);
    fireEvent.keyDown(document, { key: 'Escape' });
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(onClose).toHaveBeenCalledTimes(2);
  });
});

describe('DownloadOption with onInstall', () => {
  it('opens the pop-up from the main button and keeps the file link', () => {
    const onInstall = vi.fn();
    render(<DownloadOption asset={mac} onInstall={onInstall} />);
    fireEvent.click(screen.getByRole('button', { name: 'Download free for macOS' }));
    expect(onInstall).toHaveBeenCalledWith(mac);
    expect(screen.getByRole('link', { name: /Download for Apple Silicon/ })).toHaveAttribute(
      'href',
      mac.url,
    );
  });
});
