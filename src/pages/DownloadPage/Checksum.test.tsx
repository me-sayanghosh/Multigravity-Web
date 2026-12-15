import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { downloads } from '@/config/downloads';
import { checksumCommand } from '@/lib/checksumCommand';
import { Checksum } from './Checksum';

const asset = downloads[0]!;
const sha256 = 'a'.repeat(64);

describe('Checksum', () => {
  it('says the checksum comes with the release while there is none', () => {
    render(<Checksum asset={{ ...asset, sha256: null }} />);
    expect(screen.getByText(/published with the release/)).toBeInTheDocument();
    expect(screen.getByText(checksumCommand(asset.os, asset.fileName))).toBeInTheDocument();
  });

  it('shows and copies a published checksum', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    const user = userEvent.setup();
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
    render(<Checksum asset={{ ...asset, sha256 }} />);
    await user.click(screen.getByText('SHA-256 checksum'));
    expect(screen.getByText(sha256)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Copy checksum/ }));
    expect(writeText).toHaveBeenCalledWith(sha256);
    expect(await screen.findByText('Copied')).toBeInTheDocument();
  });
});
