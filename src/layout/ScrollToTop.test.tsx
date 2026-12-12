import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Link, MemoryRouter, Route, Routes } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ScrollToTop } from './ScrollToTop';

afterEach(() => vi.restoreAllMocks());

function Pages() {
  return (
    <>
      <ScrollToTop />
      <Link to="/b">Go to B</Link>
      <Link to="/b#details">Go to details</Link>
      <Link to="/a#tab" replace state={{ preserveScroll: true }}>
        Pick a tab
      </Link>
      <Routes>
        <Route path="/a" element={<p>Page A</p>} />
        <Route path="/b" element={<p id="details">Page B</p>} />
      </Routes>
    </>
  );
}

describe('ScrollToTop', () => {
  it('scrolls to the top on a new page', async () => {
    const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    render(
      <MemoryRouter initialEntries={['/a']}>
        <Pages />
      </MemoryRouter>,
    );
    await userEvent.setup().click(screen.getByRole('link', { name: 'Go to B' }));
    expect(scrollTo).toHaveBeenLastCalledWith(0, 0);
  });

  it('scrolls to the #hash target when there is one', async () => {
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) => {
      cb(0);
      return 1;
    });
    const scrollIntoView = vi.fn();
    Element.prototype.scrollIntoView = scrollIntoView;
    render(
      <MemoryRouter initialEntries={['/a']}>
        <Pages />
      </MemoryRouter>,
    );
    await userEvent.setup().click(screen.getByRole('link', { name: 'Go to details' }));
    await act(async () => {});
    expect(scrollIntoView).toHaveBeenCalled();
  });

  it('leaves the scroll position alone when asked to preserve it', async () => {
    const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) => {
      cb(0);
      return 1;
    });
    const scrollIntoView = vi.fn();
    Element.prototype.scrollIntoView = scrollIntoView;
    render(
      <MemoryRouter initialEntries={['/a']}>
        <Pages />
      </MemoryRouter>,
    );
    scrollTo.mockClear();
    await userEvent.setup().click(screen.getByRole('link', { name: 'Pick a tab' }));
    await act(async () => {});
    expect(scrollTo).not.toHaveBeenCalled();
    expect(scrollIntoView).not.toHaveBeenCalled();
  });
});
