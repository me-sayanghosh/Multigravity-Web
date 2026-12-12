import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Icon } from './Icon';
import { icons, type IconName } from './icons';

describe('Icon', () => {
  it('is decorative (hidden) without a label', () => {
    const { container } = render(<Icon name="download" />);
    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });

  it('is announced as an image with a label', () => {
    render(<Icon name="apple" label="macOS" />);
    expect(screen.getByRole('img', { name: 'macOS' })).toBeInTheDocument();
  });

  it('renders every icon in the set', () => {
    for (const name of Object.keys(icons) as IconName[]) {
      const { container, unmount } = render(<Icon name={name} size={16} />);
      const svg = container.querySelector('svg');
      expect(svg, name).toHaveAttribute('width', '16');
      expect(svg?.children.length, name).toBeGreaterThan(0);
      unmount();
    }
  });
});
