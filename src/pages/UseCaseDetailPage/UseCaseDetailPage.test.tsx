import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { describe, expect, it } from 'vitest';
import { useCases } from '@/content/useCases';
import { UseCaseDetailPage } from './UseCaseDetailPage';

const renderAt = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/use-cases/:slug" element={<UseCaseDetailPage />} />
      </Routes>
    </MemoryRouter>,
  );

describe('UseCaseDetailPage', () => {
  it.each(useCases.map((u) => [u.slug, u] as const))('renders %s', (_slug, useCase) => {
    renderAt(`/use-cases/${useCase.slug}`);
    expect(screen.getByRole('heading', { level: 1, name: useCase.title })).toBeInTheDocument();
    for (const step of useCase.workflow) {
      expect(screen.getByRole('heading', { level: 3, name: step.title })).toBeInTheDocument();
    }
    // Links to the other use cases, not itself.
    const others = useCases.filter((u) => u.slug !== useCase.slug);
    for (const other of others) {
      expect(screen.getByRole('link', { name: new RegExp(`^${other.title}`) })).toBeInTheDocument();
    }
    expect(screen.queryByRole('link', { name: new RegExp(`^${useCase.title}`) })).toBeNull();
    expect(screen.getByRole('link', { name: 'Use cases' })).toHaveAttribute('href', '/use-cases');
  });

  it('shows the not-found page for an unknown slug', () => {
    renderAt('/use-cases/astronaut');
    expect(screen.getByRole('heading', { level: 1, name: 'Page not found' })).toBeInTheDocument();
  });
});
