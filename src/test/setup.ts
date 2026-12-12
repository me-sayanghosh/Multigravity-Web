import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

afterEach(() => {
  cleanup();
});

// jsdom does not implement scrolling; layout code calls these on navigation.
window.scrollTo = () => {};
Element.prototype.scrollIntoView = () => {};

// jsdom has no canvas; components that draw treat a null context as "skip".
HTMLCanvasElement.prototype.getContext = (() =>
  null) as typeof HTMLCanvasElement.prototype.getContext;
