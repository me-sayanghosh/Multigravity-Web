import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { downloads, formatLabels } from '@/config/downloads';
import { latestRelease } from '@/config/releases';
import { site } from '@/config/site';
import { DownloadPage } from './DownloadPage';

const extensions = { dmg: '.dmg', exe: '.exe', AppImage: '.AppImage', deb: '.deb' } as const;

describe('download matrix', () => {
  it('covers every OS × architecture × package the desktop build produces', () => {
    const ids = downloads.map((d) => `${d.os}/${d.arch}/${d.format}`).sort();
    expect(ids).toEqual([
      'linux/arm64/AppImage',
      'linux/arm64/deb',
      'linux/x64/AppImage',
      'linux/x64/deb',
      'mac/arm64/dmg',
      'mac/x64/dmg',
      'windows/arm64/exe',
      'windows/x64/exe',
    ]);
    expect(new Set(downloads.map((d) => d.url)).size).toBe(downloads.length);
  });

  it.each(downloads.map((d) => [d.id, d] as const))('%s renders a valid link', (_id, asset) => {
    render(
      <MemoryRouter initialEntries={[`/download#${asset.os}`]}>
        <DownloadPage showcase={false} />
      </MemoryRouter>,
    );
    const link = screen.getByRole('link', {
      name: `${asset.label}, ${formatLabels[asset.format]}`,
    });
    const href = link.getAttribute('href')!;
    const url = new URL(href);

    expect(url.protocol).toBe('https:');
    expect(href).toBe(
      `${site.repo.url}/releases/download/${latestRelease.tag}/${encodeURI(asset.fileName)}`,
    );
    expect(asset.fileName.endsWith(extensions[asset.format])).toBe(true);
    expect(asset.fileName).toContain(latestRelease.version);
    expect(link).toHaveAttribute('download', asset.fileName);
  });
});
