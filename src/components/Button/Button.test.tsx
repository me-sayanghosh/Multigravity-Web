import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import { Button } from './Button';
import styles from './Button.module.css';

const withRouter = (ui: ReactNode) => render(<MemoryRouter>{ui}</MemoryRouter>);

describe('Button', () => {
  it('renders a type="button" by default and handles clicks', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Save</Button>);
    const button = screen.getByRole('button', { name: 'Save' });
    expect(button).toHaveAttribute('type', 'button');
    await user.click(button);
    expect(onClick).toHaveBeenCalledOnce();
  });

  it('applies variant and size classes', () => {
    render(
      <Button variant="secondary" size="lg">
        More
      </Button>,
    );
    const button = screen.getByRole('button', { name: 'More' });
    expect(button).toHaveClass(styles.secondary!, styles.lg!);
  });

  it('does not fire clicks when disabled', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <Button disabled onClick={onClick}>
        Save
      </Button>,
    );
    await user.click(screen.getByRole('button', { name: 'Save' }));
    expect(onClick).not.toHaveBeenCalled();
  });

  it('keeps icons out of the accessible name', () => {
    render(<Button iconEnd={<svg data-testid="icon" />}>Download</Button>);
    expect(screen.getByRole('button', { name: 'Download' })).toBeInTheDocument();
    expect(screen.getByTestId('icon').parentElement).toHaveAttribute('aria-hidden', 'true');
  });

  it('renders a router link for internal hrefs', () => {
    withRouter(<Button href="/download">Download</Button>);
    const link = screen.getByRole('link', { name: 'Download' });
    expect(link).toHaveAttribute('href', '/download');
    expect(link).not.toHaveAttribute('target');
  });

  it('opens external hrefs in a new tab safely', () => {
    withRouter(<Button href="https://github.com/multigravity/multigravity">GitHub</Button>);
    const link = screen.getByRole('link', { name: 'GitHub' });
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('keeps download links in the same tab', () => {
    withRouter(
      <Button href="https://example.com/MultiGravity-1.1.0-arm64.dmg" download>
        Download for Apple Silicon
      </Button>,
    );
    const link = screen.getByRole('link', { name: 'Download for Apple Silicon' });
    expect(link).toHaveAttribute('download');
    expect(link).not.toHaveAttribute('target');
  });
});
