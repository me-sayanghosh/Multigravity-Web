import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { Accordion } from './Accordion';

const items = [
  { id: 'a', title: 'First question', content: 'First answer' },
  { id: 'b', title: 'Second question', content: 'Second answer' },
];

describe('Accordion', () => {
  it('starts closed and opens on click', async () => {
    const user = userEvent.setup();
    const { container } = render(<Accordion items={items} />);
    const details = container.querySelectorAll('details');
    expect(details[0]).not.toHaveAttribute('open');
    await user.click(screen.getByText('First question'));
    expect(details[0]).toHaveAttribute('open');
  });

  it('honours defaultOpen', () => {
    const { container } = render(<Accordion items={items} defaultOpen={['b']} />);
    const details = container.querySelectorAll('details');
    expect(details[1]).toHaveAttribute('open');
    expect(details[0]).not.toHaveAttribute('open');
  });

  it('groups items with a shared name when exclusive', () => {
    const { container } = render(<Accordion items={items} exclusive />);
    const names = Array.from(container.querySelectorAll('details'), (d) => d.getAttribute('name'));
    expect(names[0]).toBeTruthy();
    expect(names[0]).toBe(names[1]);
  });
});
