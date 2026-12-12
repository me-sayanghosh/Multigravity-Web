import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { downloads } from '@/config/downloads';
import { DownloadToast } from './DownloadToast';

const asset = downloads[0]!;

afterEach(() => vi.useRealTimers());

describe('DownloadToast', () => {
  it('thanks the visitor and closes itself', () => {
    vi.useFakeTimers();
    const onClose = vi.fn();
    render(<DownloadToast asset={asset} onClose={onClose} timeoutMs={1000} />);
    expect(screen.getByRole('status')).toHaveTextContent('Thanks for downloading MultiGravity');
    act(() => vi.advanceTimersByTime(1000));
    expect(onClose).toHaveBeenCalled();
  });

  it('jumps to the install steps', () => {
    const heading = document.createElement('h3');
    heading.id = `install-${asset.os}`;
    heading.scrollIntoView = vi.fn();
    document.body.append(heading);
    const onClose = vi.fn();
    render(<DownloadToast asset={asset} onClose={onClose} />);
    fireEvent.click(screen.getByRole('button', { name: 'Install steps' }));
    expect(heading.scrollIntoView).toHaveBeenCalled();
    expect(heading).toHaveFocus();
    expect(onClose).toHaveBeenCalled();
    heading.remove();
  });
});
