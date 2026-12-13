import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { afterEach, describe, expect, it } from 'vitest';
import { footerNav, isNavGroup, mainNav } from '@/config/navigation';
import { site } from '@/config/site';
import { AppLayout } from './AppLayout';

function renderLayout(path = '/') {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route element={<AppLayout />}>
          <Route index element={<h1>Home</h1>} />
          <Route path="/product" element={<h1>Product</h1>} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );
}

afterEach(() => localStorage.clear());

// jsdom applies the rules inside every @media block regardless of width, so
// the desktop-only nav is display:none here and has no accessible name.
// These tests find it through the DOM instead.
function desktopNav(): HTMLElement {
  const nav = document.querySelector<HTMLElement>('nav[aria-label="Main"]');
  if (!nav) throw new Error('desktop nav not found');
  return nav;
}

describe('NavBar', () => {
  it('renders every top-level item from the nav config', () => {
    renderLayout();
    const nav = desktopNav();
    for (const item of mainNav) {
      const element = within(nav).getByText(item.label).closest('a, button');
      expect(element?.tagName).toBe(isNavGroup(item) ? 'BUTTON' : 'A');
    }
  });

  it('has a home link, a GitHub link and a Download call to action', () => {
    renderLayout();
    const header = screen.getByRole('banner');
    expect(within(header).getByRole('link', { name: `${site.name} home` })).toHaveAttribute(
      'href',
      '/',
    );
    expect(within(header).getByText('GitHub (opens in a new tab)').closest('a')).toHaveAttribute(
      'href',
      site.links.github,
    );
    expect(within(header).getByRole('link', { name: 'Download' })).toHaveAttribute(
      'href',
      '/download',
    );
  });
});

describe('Mobile menu', () => {
  it('opens and closes from the menu button', async () => {
    const user = userEvent.setup();
    renderLayout();
    const button = screen.getByRole('button', { name: 'Open menu' });
    expect(button).toHaveAttribute('aria-expanded', 'false');

    await user.click(button);
    expect(screen.getByRole('button', { name: 'Close menu' })).toHaveAttribute(
      'aria-expanded',
      'true',
    );
    expect(screen.getByRole('navigation', { name: 'Main menu' })).toBeVisible();
    expect(document.body.style.overflow).toBe('hidden');

    await user.click(screen.getByRole('button', { name: 'Close menu' }));
    expect(screen.queryByRole('navigation', { name: 'Main menu' })).not.toBeInTheDocument();
    expect(document.body.style.overflow).toBe('');
  });

  it('closes on Escape', async () => {
    const user = userEvent.setup();
    renderLayout();
    await user.click(screen.getByRole('button', { name: 'Open menu' }));
    await user.keyboard('{Escape}');
    expect(screen.getByRole('button', { name: 'Open menu' })).toHaveAttribute(
      'aria-expanded',
      'false',
    );
  });

  it('returns focus to the menu button on Escape even if a click never focused it (Safari)', async () => {
    const user = userEvent.setup();
    renderLayout();
    await user.click(screen.getByRole('button', { name: 'Open menu' }));
    (document.activeElement as HTMLElement).blur();
    expect(document.body).toHaveFocus();
    await user.keyboard('{Escape}');
    expect(screen.getByRole('button', { name: 'Open menu' })).toHaveFocus();
  });

  it('closes after following a link', async () => {
    const user = userEvent.setup();
    renderLayout();
    await user.click(screen.getByRole('button', { name: 'Open menu' }));
    const drawer = screen.getByRole('navigation', { name: 'Main menu' });
    await user.click(within(drawer).getByRole('link', { name: 'Overview' }));
    expect(screen.getByRole('heading', { level: 1, name: 'Product' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Open menu' })).toBeInTheDocument();
  });
});

describe('Footer', () => {
  it('renders every footer column and link', () => {
    renderLayout();
    const footer = screen.getByRole('navigation', { name: 'Footer' });
    for (const group of footerNav) {
      expect(within(footer).getByRole('heading', { name: group.label })).toBeInTheDocument();
      for (const link of group.links) {
        expect(
          within(footer).getByRole('link', { name: new RegExp(`^${link.label}`) }),
        ).toBeInTheDocument();
      }
    }
  });

  it('shows the copyright year and the disclaimer', () => {
    renderLayout();
    const footer = screen.getByRole('contentinfo');
    expect(footer).toHaveTextContent(`© ${new Date().getFullYear()} ${site.name}`);
    expect(footer).toHaveTextContent(site.disclaimer);
  });
});
