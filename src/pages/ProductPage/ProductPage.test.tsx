import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { capabilities } from '@/content/capabilities';
import { features } from '@/content/features';
import { ProductPage } from './ProductPage';

const renderPage = () =>
  render(
    <MemoryRouter>
      <ProductPage />
    </MemoryRouter>,
  );

describe('ProductPage', () => {
  it('has one h1 and a section per feature, each linkable by id', () => {
    renderPage();
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    for (const feature of features) {
      expect(screen.getByRole('heading', { level: 2, name: feature.title })).toBeInTheDocument();
      expect(document.getElementById(feature.id)).not.toBeNull();
    }
  });

  it('keeps the nav’s /product#mobile link working', () => {
    renderPage();
    expect(document.getElementById('mobile')).not.toBeNull();
  });

  it('lists the smaller capabilities', () => {
    renderPage();
    for (const item of capabilities) {
      expect(screen.getByRole('heading', { level: 3, name: item.title })).toBeInTheDocument();
    }
  });
});
