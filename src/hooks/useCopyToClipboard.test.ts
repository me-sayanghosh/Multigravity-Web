import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useCopyToClipboard } from './useCopyToClipboard';

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

function stubClipboard(writeText: (text: string) => Promise<void>) {
  vi.stubGlobal('navigator', { ...navigator, clipboard: { writeText } });
}

describe('useCopyToClipboard', () => {
  it('writes the text and sets copied, then resets it', async () => {
    vi.useFakeTimers();
    const writeText = vi.fn().mockResolvedValue(undefined);
    stubClipboard(writeText);

    const { result } = renderHook(() => useCopyToClipboard(1000));
    await act(async () => {
      expect(await result.current.copy('npm install')).toBe(true);
    });

    expect(writeText).toHaveBeenCalledWith('npm install');
    expect(result.current.copied).toBe(true);

    act(() => vi.advanceTimersByTime(1000));
    expect(result.current.copied).toBe(false);
  });

  it('reports failure when the clipboard rejects and the fallback fails', async () => {
    stubClipboard(vi.fn().mockRejectedValue(new Error('denied')));
    document.execCommand = vi.fn().mockReturnValue(false);

    const { result } = renderHook(() => useCopyToClipboard());
    await act(async () => {
      expect(await result.current.copy('x')).toBe(false);
    });
    expect(result.current.copied).toBe(false);
  });
});
