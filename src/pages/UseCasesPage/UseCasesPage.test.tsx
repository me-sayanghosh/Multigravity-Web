import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { useCases } from '@/content/useCases';
import { UseCasesPage } from './UseCasesPage';

describe('UseCasesPage', () => {
  it('links to every use case', () => {
    render(
      <MemoryRouter>
        <UseCasesPage />
      </MemoryRouter>,
    );
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    for (const useCase of useCases) {
      expect(screen.getByRole('link', { name: new RegExp(`^${useCase.title}`) })).toHaveAttribute(
        'href',
        `/use-cases/${useCase.slug}`,
      );
    }
  });
});
