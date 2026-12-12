import { render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ParticleField } from './ParticleField';

/** Minimal 2D context that records how many dots were drawn. */
function fakeContext() {
  return {
    arcs: 0,
    setTransform: vi.fn(),
    clearRect: vi.fn(),
    beginPath: vi.fn(),
    fill: vi.fn(),
    arc(this: { arcs: number }) {
      this.arcs += 1;
    },
    globalAlpha: 1,
    fillStyle: '',
  };
}

function stubBrowser(reduced: boolean) {
  const context = fakeContext();
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(
    context as unknown as CanvasRenderingContext2D,
  );
  vi.spyOn(HTMLCanvasElement.prototype, 'getBoundingClientRect').mockReturnValue(
    new DOMRect(0, 0, 800, 600),
  );
  vi.stubGlobal(
    'matchMedia',
    vi.fn((query: string) => ({
      matches: reduced && query.includes('reduce'),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })),
  );
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      disconnect() {}
    },
  );
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      observe() {}
      disconnect() {}
    },
  );
  const raf = vi.fn(() => 1);
  vi.stubGlobal('requestAnimationFrame', raf);
  vi.stubGlobal('cancelAnimationFrame', vi.fn());
  return { context, raf };
}

beforeEach(() => vi.restoreAllMocks());
afterEach(() => vi.unstubAllGlobals());

describe('ParticleField', () => {
  it('is decorative', () => {
    const { container } = render(<ParticleField />);
    expect(container.querySelector('canvas')).toHaveAttribute('aria-hidden', 'true');
  });

  it('animates when motion is allowed', () => {
    const { raf } = stubBrowser(false);
    render(<ParticleField />);
    expect(raf).toHaveBeenCalled();
  });

  it('draws one still frame and never animates with reduced motion', () => {
    const { context, raf } = stubBrowser(true);
    render(<ParticleField />);
    expect(raf).not.toHaveBeenCalled();
    expect(context.arcs).toBeGreaterThan(0);
  });
});
