import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { downloadsFor, formatLabels, type OS } from '@/config/downloads';
import { requirements } from '@/config/requirements';
import { OsPanel } from './OsPanel';

const renderPanel = (os: OS) =>
  render(
    <MemoryRouter>
      <OsPanel os={os} />
    </MemoryRouter>,
  );

describe('OsPanel', () => {
  it.each(['mac', 'windows'] as const)('lists every %s build in one group', (os) => {
    renderPanel(os);
    for (const asset of downloadsFor(os)) {
      expect(
        screen.getByRole('link', { name: `${asset.label}, ${formatLabels[asset.format]}` }),
      ).toHaveAttribute('href', asset.url);
    }
  });

  it('groups Linux builds by package type', () => {
    renderPanel('linux');
    const appImage = screen.getByRole('region', { name: 'AppImage' });
    const deb = screen.getByRole('region', { name: 'Debian package (.deb)' });
    expect(within(appImage).getAllByRole('heading', { level: 4 })).toHaveLength(2);
    expect(within(deb).getAllByRole('heading', { level: 4 })).toHaveLength(2);
  });

  it.each(['mac', 'windows', 'linux'] as const)('lists the %s system requirements', (os) => {
    renderPanel(os);
    const section = screen.getByRole('region', { name: 'System requirements' });
    for (const item of requirements[os].items) {
      expect(within(section).getByText(item)).toBeInTheDocument();
    }
  });
});
