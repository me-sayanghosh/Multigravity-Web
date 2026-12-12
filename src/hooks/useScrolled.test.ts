import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useScrolled } from './useScrolled';

function scrollTo(y: number) {
  Object.defineProperty(window, 'scrollY', { value: y, configurable: true });
  window.dispatchEvent(new Event('scroll'));
}

afterEach(() => {
  scrollTo(0);
  vi.restoreAllMocks();
});

describe('useScrolled', () => {
  it('flips once the page scrolls past the threshold', () => {
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) => {
      cb(0);
      return 1;
    });
    const { result } = renderHook(() => useScrolled(10));
    expect(result.current).toBe(false);

    act(() => scrollTo(50));
    expect(result.current).toBe(true);

    act(() => scrollTo(5));
    expect(result.current).toBe(false);
  });
});
