import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { buildDownloads } from '@/config/downloads';
import { latestRelease, releases } from '@/config/releases';
import { changelog } from '@/content/changelog';
import { ReleasesPage } from './ReleasesPage';

const renderPage = (showcase: boolean) =>
  render(
    <MemoryRouter>
      <ReleasesPage showcase={showcase} />
    </MemoryRouter>,
  );

describe('ReleasesPage', () => {
  it('lists every release newest first, marking the latest', () => {
    renderPage(false);
    const headings = screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent);
    expect(headings).toEqual(releases.map((r) => r.version));
    const latest = screen.getByRole('article', { name: latestRelease.version });
    expect(within(latest).getByText('Latest')).toBeInTheDocument();
  });

  it('links each release’s files to that release', () => {
    renderPage(false);
    for (const release of releases) {
      const article = screen.getByRole('article', { name: release.version });
      for (const asset of buildDownloads(release)) {
        expect(within(article).getByRole('link', { name: asset.fileName })).toHaveAttribute(
          'href',
          asset.url,
        );
      }
    }
  });

  it('shows file names without links while nothing is published', () => {
    renderPage(true);
    expect(screen.getByText(/not published on GitHub yet/)).toBeInTheDocument();
    const [asset] = buildDownloads(latestRelease);
    for (const name of screen.getAllByText(asset!.fileName)) {
      expect(name.closest('a')).toBeNull();
    }
  });

  it('has release notes for every release', () => {
    renderPage(false);
    for (const release of releases) {
      const entry = changelog.find((e) => e.version === release.version);
      expect(entry, `changelog for ${release.version}`).toBeDefined();
      const article = screen.getByRole('article', { name: release.version });
      expect(within(article).getByText(entry!.highlights)).toBeInTheDocument();
    }
  });
});
