import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { checkout } from '@/config/pricing';
import type { startCheckout as Start } from '@/lib/checkout';
import { BuyPage } from './BuyPage';
import { ThanksPage } from './ThanksPage';

const startCheckout = vi.hoisted(() => vi.fn<typeof Start>());
vi.mock('@/lib/checkout', () => ({ startCheckout }));

function at(path: string, page: React.ReactNode) {
  return render(<MemoryRouter initialEntries={[path]}>{page}</MemoryRouter>);
}

afterEach(() => {
  checkout.productId = '';
  startCheckout.mockReset();
  vi.restoreAllMocks();
});

describe('/thanks', () => {
  it('says the key is on its way by email, and never shows it', () => {
    at(
      '/thanks?payment_id=pay_1&status=succeeded&email=a%40b.co&license_key=ABCD-1234',
      <ThanksPage />,
    );
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/Thank you/);
    expect(screen.getByText(/emailing your license key/)).toBeInTheDocument();
    expect(screen.getByText('Paste the key and choose Activate')).toBeInTheDocument();
    expect(document.body).not.toHaveTextContent('ABCD-1234');
    expect(document.body).not.toHaveTextContent('a@b.co');
  });

  it('wipes the key and email from the address bar', () => {
    window.history.pushState({}, '', '/thanks?status=succeeded&license_key=ABCD-1234');
    const replace = vi.spyOn(window.history, 'replaceState');
    at('/thanks?status=succeeded&license_key=ABCD-1234', <ThanksPage />);
    expect(replace).toHaveBeenCalledWith(expect.anything(), '', '/thanks');
  });

  it('says so while the payment is still being confirmed', () => {
    at('/thanks?status=processing', <ThanksPage />);
    expect(screen.getByText(/still being confirmed/)).toBeInTheDocument();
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

  it('opens the pop-up checkout straight away, and says where the key went', async () => {
    checkout.productId = 'pdt_123';
    startCheckout.mockImplementation(async (_source, events) => {
      events.onOutcome({ status: 'succeeded', email: 'buyer@example.com' });
      return 'opened';
    });
    at('/buy?from=app', <BuyPage />);
    expect(startCheckout).toHaveBeenCalledTimes(1);
    expect(startCheckout.mock.calls[0]?.[0]).toBe('app');
    const dialog = await screen.findByRole('dialog', { name: /Thank you/ });
    expect(dialog).toHaveTextContent(
      'Dodo Payments is emailing your license key to buyer@example.com',
    );
    expect(dialog).toHaveTextContent('Paste the key and choose Activate');
  });
});
