import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { InstallDialogProvider } from '@/components/InstallDialog';
import { describe, expect, it } from 'vitest';
import { checkout } from '@/config/pricing';
import { site } from '@/config/site';
import { faq } from '@/content/faq';
import { features } from '@/content/features';
import { useCases } from '@/content/useCases';
import { HomePage } from './HomePage';

function renderHome() {
  return render(
    <MemoryRouter>
      <InstallDialogProvider>
        <HomePage />
      </InstallDialogProvider>
    </MemoryRouter>,
  );
}

describe('HomePage', () => {
  it('has a single h1 with the tagline', () => {
    renderHome();
    const headings = screen.getAllByRole('heading', { level: 1 });
    expect(headings).toHaveLength(1);
    expect(headings[0]).toHaveTextContent(site.tagline);
  });

  it('offers a download from the hero and no GitHub button', () => {
    renderHome();
    const hero = screen.getByRole('region', { name: site.tagline });
    expect(within(hero).getByRole('button', { name: /^Download/ })).toBeInTheDocument();
    expect(within(hero).queryByText(/GitHub/)).not.toBeInTheDocument();
  });

  it('has a free download section that opens the install pop-up', async () => {
    const user = userEvent.setup();
    renderHome();
    const section = screen.getByRole('region', { name: /Try it free for 48 hours/ });
    expect(section).toHaveAttribute('id', 'download');
    expect(within(section).getByText('MultiGravity Pro')).toBeInTheDocument();
    expect(within(section).getByText('Limited-time offer')).toBeInTheDocument();
    expect(within(section).getByText('$20').tagName).toBe('S');
    expect(within(section).getByText('50% off')).toBeInTheDocument();
    expect(within(section).queryByRole('group', { name: 'Billing' })).not.toBeInTheDocument();
    expect(within(section).queryByText(/a month/)).not.toBeInTheDocument();
    expect(within(section).getByText('for 48 hours')).toBeInTheDocument();
    // The button goes straight to Dodo's checkout with the launch code applied.
    const cta = within(section).getByRole('link', { name: 'Get Pro for $10' });
    const href = new URL(cta.getAttribute('href') ?? '');
    expect(href.origin + href.pathname).toBe(`${checkout.host}/buy/${checkout.productId}`);
    expect(href.searchParams.get('discountCode')).toBe('LAUNCH50');
    expect(href.searchParams.get('redirect_url')).toMatch(/\/thanks$/);
    await user.click(within(section).getByRole('button', { name: 'Download free' }));
    expect(screen.getByRole('dialog', { name: 'Install MultiGravity' })).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('describes each feature with its own heading', () => {
    renderHome();
    const section = screen.getByRole('region', { name: /many agents at once/ });
    const shown = within(section).getAllByRole('heading', { level: 3 });
    expect(shown).toHaveLength(features.length);
    shown.forEach((heading, i) => expect(heading).toHaveTextContent(features[i]!.title));
  });

  it('links every use case to its page', () => {
    renderHome();
    for (const useCase of useCases) {
      expect(screen.getByRole('link', { name: new RegExp(`^${useCase.title}`) })).toHaveAttribute(
        'href',
        `/use-cases/${useCase.slug}`,
      );
    }
  });

  it('lists every FAQ question', () => {
    renderHome();
    const section = screen.getByRole('region', { name: 'Questions, answered' });
    for (const item of faq) expect(within(section).getByText(item.question)).toBeInTheDocument();
  });
});
