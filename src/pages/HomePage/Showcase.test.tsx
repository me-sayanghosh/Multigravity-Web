import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { STEP_MS, tour } from '@/content/tour';
import { Showcase } from './Showcase';

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

const current = () => screen.getByRole('button', { current: 'step' });

describe('Showcase', () => {
  it('shows the first step with alt text on every screenshot', () => {
    render(<Showcase />);
    expect(current()).toHaveTextContent(tour[0]!.title);
    expect(screen.getAllByRole('img')).toHaveLength(tour.length);
    expect(screen.getByText(tour[0]!.caption)).toBeInTheDocument();
  });

  it('advances while playing and stops when paused', () => {
    render(<Showcase />);
    fireEvent.click(screen.getByRole('button', { name: 'Play the tour' }));
    act(() => vi.advanceTimersByTime(STEP_MS));
    expect(current()).toHaveTextContent(tour[1]!.title);

    fireEvent.click(screen.getByRole('button', { name: 'Pause the tour' }));
    act(() => vi.advanceTimersByTime(STEP_MS * 3));
    expect(current()).toHaveTextContent(tour[1]!.title);
  });

  it('wraps around after the last step', () => {
    render(<Showcase />);
    fireEvent.click(screen.getByRole('button', { name: 'Play the tour' }));
    act(() => vi.advanceTimersByTime(STEP_MS * tour.length));
    expect(current()).toHaveTextContent(tour[0]!.title);
  });

  it('jumps to a step when it is picked', () => {
    render(<Showcase />);
    fireEvent.click(screen.getByRole('button', { name: tour[2]!.title }));
    expect(current()).toHaveTextContent(tour[2]!.title);
    expect(screen.getByText(tour[2]!.caption)).toBeInTheDocument();
  });
});
