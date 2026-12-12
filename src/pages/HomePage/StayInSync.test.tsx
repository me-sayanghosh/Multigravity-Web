import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { site } from '@/config/site';
import { StayInSync } from './StayInSync';

const renderWith = (endpoint: string | null) =>
  render(
    <MemoryRouter>
      <StayInSync endpoint={endpoint} />
    </MemoryRouter>,
  );

afterEach(() => vi.unstubAllGlobals());

describe('StayInSync', () => {
  it('offers the release feeds and collects no email without an endpoint', () => {
    renderWith(null);
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Watch releases on GitHub/ })).toHaveAttribute(
      'href',
      site.links.releases,
    );
    expect(screen.getByRole('link', { name: /Release feed/ })).toHaveAttribute(
      'href',
      `${site.repo.url}/releases.atom`,
    );
  });

  it('rejects an invalid address without sending it', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    const user = userEvent.setup();
    renderWith('https://example.test/subscribe');
    await user.type(screen.getByRole('textbox', { name: 'Email address' }), 'not-an-email');
    await user.click(screen.getByRole('button', { name: 'Subscribe' }));
    expect(screen.getByRole('textbox', { name: 'Email address' })).toHaveAttribute(
      'aria-invalid',
      'true',
    );
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('posts the address and confirms', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true });
    vi.stubGlobal('fetch', fetchMock);
    const user = userEvent.setup();
    renderWith('https://example.test/subscribe');
    await user.type(screen.getByRole('textbox', { name: 'Email address' }), 'dev@example.com');
    await user.click(screen.getByRole('button', { name: 'Subscribe' }));
    expect(await screen.findByRole('status')).toHaveTextContent(/Thanks/);
    expect(fetchMock).toHaveBeenCalledWith(
      'https://example.test/subscribe',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({ email: 'dev@example.com' }),
      }),
    );
  });

  it('shows an error when the request fails', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')));
    const user = userEvent.setup();
    renderWith('https://example.test/subscribe');
    await user.type(screen.getByRole('textbox', { name: 'Email address' }), 'dev@example.com');
    await user.click(screen.getByRole('button', { name: 'Subscribe' }));
    expect(await screen.findByText(/did not go through/)).toBeInTheDocument();
  });
});
