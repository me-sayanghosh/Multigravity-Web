import { render, screen } from '@testing-library/react';
import { site } from '@/config/site';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import App from '@/app/App';

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
}

describe('App routes', () => {
  it('renders the home page at /', () => {
    renderAt('/');
    expect(screen.getByRole('heading', { level: 1, name: site.tagline })).toBeInTheDocument();
  });

  it('renders the not-found page for unknown routes', async () => {
    renderAt('/does-not-exist');
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Page not found' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Back to home' })).toHaveAttribute('href', '/');
  });

  it('wraps pages in the shared layout with a skip link to <main>', () => {
    renderAt('/');
    expect(screen.getByRole('link', { name: 'Skip to content' })).toHaveAttribute('href', '#main');
    expect(screen.getByRole('main')).toHaveAttribute('id', 'main');
    expect(screen.getByRole('main')).toContainElement(
      screen.getByRole('heading', { level: 1, name: site.tagline }),
    );
  });

  it.each([
    ['/product', 'A command center for every account you own'],
    ['/download', 'Download MultiGravity'],
    ['/use-cases', 'However you work, every agent keeps moving'],
    ['/use-cases/team-lead', 'Team lead'],
    ['/releases', 'What’s new in MultiGravity'],
    ['/security', 'Your accounts stay yours'],
    ['/privacy', 'Privacy'],
    ['/terms', 'Terms'],
  ])('loads %s on demand', async (path, title) => {
    renderAt(path);
    expect(await screen.findByRole('heading', { level: 1, name: title })).toBeInTheDocument();
  });
});
