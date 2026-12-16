import { useLayoutEffect, useRef, type RefObject } from 'react';
import { notchBody, notchPath, RELEASE, type NotchLayout } from './notchShape';

/** A quick spring with a touch of bounce. */
const STIFFNESS = 190;
const DAMPING = 21;

type Parts = {
  /** Takes the custom properties below; as wide as the page. */
  bar: RefObject<HTMLElement | null>;
  outline: RefObject<SVGPathElement | null>;
  /** Box of the docked notch, sized in CSS. */
  notch: RefObject<HTMLElement | null>;
  /** Box of the floating pill, sized in CSS. */
  pill: RefObject<HTMLElement | null>;
};

/**
 * Springs the navbar between notch (`floating` false) and pill (true). It can
 * turn round halfway without a jump. Every frame redraws the outline and sets
 * on the bar, for the content to follow without any layout work:
 *   --inset  how far each side has moved in, px
 *   --drop   how far the middle has moved down, px
 *   --float  0 while attached to the top edge, 1 once it floats
 * With reduced motion it switches at once.
 */
export function useNotchMorph(floating: boolean, { bar, outline, notch, pill }: Parts): void {
  /** Where the spring is; kept between changes of direction. Null before the first draw. */
  const spring = useRef<{ progress: number; speed: number } | null>(null);

  useLayoutEffect(() => {
    const target = floating ? 1 : 0;
    const state = (spring.current ??= { progress: target, speed: 0 });
    let layout: NotchLayout | null = null;
    let middle = 0;

    const measure = () => {
      if (!bar.current || !notch.current || !pill.current) return;
      const docked = notch.current;
      middle = docked.offsetTop + docked.offsetHeight / 2;
      layout = {
        width: bar.current.offsetWidth,
        notch: { width: docked.offsetWidth, bottom: docked.offsetTop + docked.offsetHeight },
        pill: {
          width: pill.current.offsetWidth,
          top: pill.current.offsetTop,
          height: pill.current.offsetHeight,
        },
      };
    };

    const draw = () => {
      if (!layout?.width || !bar.current) return;
      const { progress } = state;
      const body = notchBody(layout, progress);
      const inset = (layout.notch.width - (body.right - body.left)) / 2;
      // Docked, the content sits in the notch's own box; afloat, in the middle of the pill.
      const pillMiddle = layout.pill.top + layout.pill.height / 2;
      const float = Math.min(1, Math.max(0, (progress - RELEASE) / (1 - RELEASE)));
      outline.current?.setAttribute('d', notchPath(layout, progress));
      bar.current.style.setProperty('--inset', `${inset.toFixed(2)}px`);
      bar.current.style.setProperty('--drop', `${((pillMiddle - middle) * progress).toFixed(2)}px`);
      bar.current.style.setProperty('--float', float.toFixed(3));
    };

    const settle = () => {
      state.progress = target;
      state.speed = 0;
      draw();
    };

    let frame = 0;
    let last = performance.now();
    const step = (now: number) => {
      // Small fixed steps keep the spring the same on every display.
      let left = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      while (left > 0) {
        const dt = Math.min(left, 1 / 240);
        state.speed += ((target - state.progress) * STIFFNESS - state.speed * DAMPING) * dt;
        state.progress += state.speed * dt;
        left -= dt;
      }
      if (Math.abs(target - state.progress) < 0.001 && Math.abs(state.speed) < 0.01) {
        settle();
        return;
      }
      draw();
      frame = requestAnimationFrame(step);
    };

    measure();
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) settle();
    else {
      draw();
      if (state.progress !== target) frame = requestAnimationFrame(step);
    }

    // Watch the boxes, not the window: they can also change when styles arrive late.
    let observer: ResizeObserver | undefined;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(() => {
        measure();
        draw();
      });
      for (const { current } of [bar, notch, pill]) if (current) observer.observe(current);
    }
    return () => {
      cancelAnimationFrame(frame);
      observer?.disconnect();
    };
  }, [floating, bar, outline, notch, pill]);
}
