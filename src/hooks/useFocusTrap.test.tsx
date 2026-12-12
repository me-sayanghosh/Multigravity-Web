import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useRef } from 'react';
import { beforeAll, describe, expect, it } from 'vitest';
import { useFocusTrap } from './useFocusTrap';
import { useScrollLock } from './useScrollLock';

// jsdom has no layout, so give every element a box to count as rendered.
beforeAll(() => {
  HTMLElement.prototype.getClientRects = () => [{ width: 1, height: 1 }] as unknown as DOMRectList;
});

function Trap({ active }: { active: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useFocusTrap(ref, active);
  useScrollLock(active);
  return (
    <>
      <button type="button">Outside</button>
      <div ref={ref}>
        <button type="button">First</button>
        <button type="button">Last</button>
      </div>
    </>
  );
}

describe('useFocusTrap + useScrollLock', () => {
  it('cycles Tab focus inside the container and locks scrolling', async () => {
    const user = userEvent.setup();
    render(<Trap active />);
    screen.getByRole('button', { name: 'First' }).focus();

    await user.tab();
    expect(screen.getByRole('button', { name: 'Last' })).toHaveFocus();
    await user.tab();
    expect(screen.getByRole('button', { name: 'First' })).toHaveFocus();
    await user.tab({ shift: true });
    expect(screen.getByRole('button', { name: 'Last' })).toHaveFocus();

    expect(document.body.style.overflow).toBe('hidden');
  });

  it('releases focus and scrolling when inactive', async () => {
    const user = userEvent.setup();
    const { rerender } = render(<Trap active />);
    rerender(<Trap active={false} />);
    expect(document.body.style.overflow).toBe('');
    screen.getByRole('button', { name: 'Last' }).focus();
    await user.tab();
    expect(screen.getByRole('button', { name: 'Last' })).not.toHaveFocus();
  });
});
