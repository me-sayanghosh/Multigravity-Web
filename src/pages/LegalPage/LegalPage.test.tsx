import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { privacy, terms } from '@/content/legal';
import { LegalPage } from './LegalPage';

describe.each([privacy, terms])('LegalPage: $title', (document) => {
  it('renders every section and is marked as a draft', () => {
    render(
      <MemoryRouter>
        <LegalPage document={document} />
      </MemoryRouter>,
    );
    expect(screen.getByRole('heading', { level: 1, name: document.title })).toBeInTheDocument();
    expect(screen.getByRole('note')).toHaveTextContent(/Draft/);
    for (const section of document.sections) {
      expect(screen.getByRole('heading', { level: 2, name: section.title })).toBeInTheDocument();
    }
  });
});
