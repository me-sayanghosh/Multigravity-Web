import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { site } from '@/config/site';
import { antigravityTermsUrl, securityTopics } from '@/content/security';
import { SecurityPage } from './SecurityPage';

const renderPage = () =>
  render(
    <MemoryRouter>
      <SecurityPage />
    </MemoryRouter>,
  );

describe('SecurityPage', () => {
  it('covers each topic in its own linkable section', () => {
    renderPage();
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    for (const topic of securityTopics) {
      expect(screen.getByRole('region', { name: topic.title })).toHaveAttribute('id', topic.id);
    }
  });

  it('points to Google’s terms and to private vulnerability reports', () => {
    renderPage();
    expect(screen.getByRole('link', { name: /Antigravity terms of service/ })).toHaveAttribute(
      'href',
      antigravityTermsUrl,
    );
    expect(screen.getByRole('link', { name: /Report a vulnerability/ })).toHaveAttribute(
      'href',
      `${site.repo.url}/security/advisories/new`,
    );
  });
});
