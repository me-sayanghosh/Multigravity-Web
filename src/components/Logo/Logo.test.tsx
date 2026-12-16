import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Logo } from './Logo';

describe('Logo', () => {
  it('is announced as one image named MultiGravity', () => {
    render(<Logo />);
    expect(screen.getByRole('img', { name: 'MultiGravity' })).toBeInTheDocument();
  });

  it('shows the wordmark by default and hides it for the mark variant', () => {
    const { container, rerender } = render(<Logo />);
    expect(container).toHaveTextContent('MultiGravity');
    rerender(<Logo variant="mark" />);
    expect(container).not.toHaveTextContent('MultiGravity');
  });

  it('is hidden from assistive tech when the label is empty', () => {
    render(<Logo label="" />);
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });

  it('draws the mark in the surrounding text colour', () => {
    const { container } = render(<Logo variant="mark" />);
    expect(container.querySelector('path')).toHaveAttribute('fill', 'currentColor');
  });
});
