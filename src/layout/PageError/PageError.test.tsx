import { lazy } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AppLayout } from './../AppLayout';

// A page whose code fails to load, as after a deploy replaced its files.
const BrokenLoad = lazy(() =>
  Promise.reject(new TypeError('Failed to fetch dynamically imported module: /assets/x.js')),
);
function Crashes(): never {
  throw new Error('render crash');
}

function renderAt(path: string) {
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route element={<AppLayout />}>
          <Route index element={<p>Home content</p>} />
          <Route path="/load" element={<BrokenLoad />} />
          <Route path="/crash" element={<Crashes />} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );
}

afterEach(() => vi.restoreAllMocks());

describe('page error handling', () => {
  it('offers a reload when a page’s code fails to load, keeping the header and footer', async () => {
    renderAt('/load');
    expect(await screen.findByRole('alert')).toHaveTextContent('This page didn’t load.');
    expect(screen.getByRole('button', { name: 'Reload the page' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Skip to content' })).toBeInTheDocument();
    expect(screen.getByRole('contentinfo')).toBeInTheDocument();
  });

  it('shows a calm message, not the stack, when a page crashes', async () => {
    renderAt('/crash');
    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('This page hit a problem.');
    expect(alert).not.toHaveTextContent('render crash');
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument();
  });

  it('clears when the visitor navigates to a working page', async () => {
    renderAt('/crash');
    await screen.findByRole('alert');
    await userEvent.setup().click(screen.getByRole('link', { name: 'Go to the home page' }));
    expect(await screen.findByText('Home content')).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});
