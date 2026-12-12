import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import type { NavGroup } from '@/config/navigation';
import { NavDropdown } from './NavDropdown';

const group: NavGroup = {
  label: 'Product',
  links: [
    { label: 'Overview', href: '/product' },
    { label: 'Security', href: '/security' },
    { label: 'Download', href: '/download' },
  ],
};

function setup() {
  render(
    <MemoryRouter>
      <ul>
        <NavDropdown group={group} />
      </ul>
      <button type="button">Elsewhere</button>
    </MemoryRouter>,
  );
  return { user: userEvent.setup(), trigger: screen.getByRole('button', { name: 'Product' }) };
}

const link = (name: string) => screen.getByRole('link', { name });

describe('NavDropdown', () => {
  it('toggles on click and reports its state', async () => {
    const { user, trigger } = setup();
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('link', { name: 'Overview' })).not.toBeInTheDocument();
    await user.click(trigger);
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
    expect(link('Overview')).toBeVisible();
  });

  it('opens with ArrowDown and focuses the first link', async () => {
    const { user, trigger } = setup();
    trigger.focus();
    await user.keyboard('{ArrowDown}');
    expect(link('Overview')).toHaveFocus();
  });

  it('opens with ArrowUp and focuses the last link', async () => {
    const { user, trigger } = setup();
    trigger.focus();
    await user.keyboard('{ArrowUp}');
    expect(link('Download')).toHaveFocus();
  });

  it('moves between links with arrows and wraps', async () => {
    const { user, trigger } = setup();
    trigger.focus();
    await user.keyboard('{ArrowDown}{ArrowDown}');
    expect(link('Security')).toHaveFocus();
    await user.keyboard('{ArrowDown}{ArrowDown}');
    expect(link('Overview')).toHaveFocus();
    await user.keyboard('{End}');
    expect(link('Download')).toHaveFocus();
  });

  it('closes on Escape and returns focus to the button', async () => {
    const { user, trigger } = setup();
    trigger.focus();
    await user.keyboard('{ArrowDown}{Escape}');
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    expect(trigger).toHaveFocus();
  });

  it('closes when focus leaves the dropdown', async () => {
    const { user, trigger } = setup();
    await user.click(trigger);
    await user.click(screen.getByRole('button', { name: 'Elsewhere' }));
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
  });
});
