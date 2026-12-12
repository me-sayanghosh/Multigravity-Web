import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { afterEach, describe, expect, it } from 'vitest';
import type { Announcement } from '@/config/announcement';
import { AnnouncementBar } from './AnnouncementBar';

const item: Announcement = {
  id: 'test-1',
  badge: 'New',
  text: 'Version 9 is out',
  linkLabel: 'Read more',
  href: '/releases',
};

const renderBar = (a: Announcement | null = item) =>
  render(
    <MemoryRouter>
      <AnnouncementBar announcement={a} />
    </MemoryRouter>,
  );

afterEach(() => localStorage.clear());

describe('AnnouncementBar', () => {
  it('shows the message as a link', () => {
    renderBar();
    expect(screen.getByRole('complementary', { name: 'Announcement' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Version 9 is out/ })).toHaveAttribute(
      'href',
      '/releases',
    );
  });

  it('hides on dismiss and stays hidden on the next visit', async () => {
    const user = userEvent.setup();
    const { unmount } = renderBar();
    await user.click(screen.getByRole('button', { name: 'Dismiss announcement' }));
    expect(screen.queryByRole('complementary')).not.toBeInTheDocument();

    unmount();
    renderBar();
    expect(screen.queryByRole('complementary')).not.toBeInTheDocument();
  });

  it('shows a new announcement even after an old one was dismissed', () => {
    localStorage.setItem('mg:announcement-dismissed:test-1', '1');
    renderBar({ ...item, id: 'test-2' });
    expect(screen.getByRole('complementary')).toBeInTheDocument();
  });

  it('renders nothing when there is no announcement', () => {
    renderBar(null);
    expect(screen.queryByRole('complementary')).not.toBeInTheDocument();
  });
});
