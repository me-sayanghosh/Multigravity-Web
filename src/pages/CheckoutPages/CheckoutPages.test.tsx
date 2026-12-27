import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { checkout } from '@/config/pricing';
import { BuyPage } from './BuyPage';
import { ThanksPage } from './ThanksPage';

function at(path: string, page: React.ReactNode) {
  return render(<MemoryRouter initialEntries={[path]}>{page}</MemoryRouter>);
}

afterEach(() => {
  checkout.productId = '';
  vi.restoreAllMocks();
});

describe('/thanks', () => {
  it('shows the license key and how to add it', () => {
    at('/thanks?payment_id=pay_1&status=succeeded&license_key=ABCD-1234', <ThanksPage />);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/Thank you/);
    expect(screen.getByText('ABCD-1234')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Copy license key/i })).toBeInTheDocument();
    expect(screen.getByText('Paste the key and choose Activate')).toBeInTheDocument();
  });

  it('takes the key out of the address bar', () => {
    window.history.pushState({}, '', '/thanks?status=succeeded&license_key=ABCD-1234');
    const replace = vi.spyOn(window.history, 'replaceState');
    at('/thanks?status=succeeded&license_key=ABCD-1234', <ThanksPage />);
    expect(replace).toHaveBeenCalledWith(expect.anything(), '', '/thanks');
  });

  it('shows the first key when Dodo sends several', () => {
    at('/thanks?status=succeeded&license_key=KEY-ONE%2CKEY-TWO', <ThanksPage />);
    expect(screen.getByText('KEY-ONE')).toBeInTheDocument();
  });

  it('says so when the payment failed', () => {
    at('/thanks?status=failed', <ThanksPage />);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/didn't go through/);
    expect(screen.queryByText(/license key/i)).not.toBeInTheDocument();
  });
});

describe('/buy', () => {
  it('says checkout is not open while no product is set', () => {
    at('/buy?from=app', <BuyPage />);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Checkout is not open yet');
  });

  it('goes on to Dodo checkout once a product is set', () => {
    checkout.productId = 'pdt_123';
    const replace = vi.fn();
    vi.spyOn(window, 'location', 'get').mockReturnValue({
      ...window.location,
      origin: 'https://multigravity.space',
      replace,
    });
    at('/buy?from=app', <BuyPage />);
    expect(replace).toHaveBeenCalledWith(
      expect.stringContaining('https://checkout.dodopayments.com/buy/pdt_123?'),
    );
    expect(String(replace.mock.calls[0]?.[0])).toContain('metadata_source=app');
  });
});
