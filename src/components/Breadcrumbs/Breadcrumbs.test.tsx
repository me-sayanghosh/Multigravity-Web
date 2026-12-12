import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { Breadcrumbs } from './Breadcrumbs';

describe('Breadcrumbs', () => {
  it('links the trail and marks the current page', () => {
    render(
      <MemoryRouter>
        <Breadcrumbs items={[{ label: 'Use cases', href: '/use-cases' }, { label: 'Team lead' }]} />
      </MemoryRouter>,
    );
    const nav = screen.getByRole('navigation', { name: 'Breadcrumb' });
    expect(within(nav).getByRole('link', { name: 'Use cases' })).toHaveAttribute(
      'href',
      '/use-cases',
    );
    expect(within(nav).getByText('Team lead')).toHaveAttribute('aria-current', 'page');
    // Separators are decorative, so the list reads as two items.
    expect(within(nav).getAllByRole('listitem')).toHaveLength(2);
  });
});
