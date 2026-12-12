import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { site } from '@/config/site';
import { faq } from '@/content/faq';
import { features } from '@/content/features';
import { useCases } from '@/content/useCases';
import { HomePage } from './HomePage';

function renderHome() {
  return render(
    <MemoryRouter>
      <HomePage />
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

  it('offers a download and the GitHub repository from the hero', () => {
    renderHome();
    const hero = screen.getByRole('region', { name: site.tagline });
    expect(within(hero).getByRole('link', { name: /^Download/ })).toHaveAttribute(
      'href',
      expect.stringMatching(/^\/download/),
    );
    expect(within(hero).getByRole('link', { name: /View on GitHub/ })).toHaveAttribute(
      'href',
      site.links.github,
    );
  });

  it('links each supported OS to its download tab', () => {
    renderHome();
    for (const [name, hash] of [
      ['macOS', 'mac'],
      ['Windows', 'windows'],
      ['Linux', 'linux'],
    ]) {
      expect(screen.getByRole('link', { name })).toHaveAttribute('href', `/download#${hash}`);
    }
  });

  it('describes each feature with its own heading', () => {
    renderHome();
    const section = screen.getByRole('region', { name: /many agents at once/ });
    const shown = within(section).getAllByRole('heading', { level: 3 });
    expect(shown).toHaveLength(features.length);
    expect(within(section).getByRole('img', { name: /Illustration: a phone/ })).toBeInTheDocument();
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
