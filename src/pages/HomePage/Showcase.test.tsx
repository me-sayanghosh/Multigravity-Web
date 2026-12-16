import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Showcase } from './Showcase';

// jsdom has no media playback, so stand in for the two calls that matter.
beforeEach(() => {
  vi.spyOn(HTMLMediaElement.prototype, 'play').mockImplementation(function (
    this: HTMLMediaElement,
  ) {
    fireEvent.play(this);
    return Promise.resolve();
  });
  vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(function (
    this: HTMLMediaElement,
  ) {
    fireEvent.pause(this);
  });
});
afterEach(() => vi.restoreAllMocks());

const film = () => screen.getByLabelText(/silent film/i) as HTMLVideoElement;

describe('Showcase', () => {
  it('starts silent, with a poster and nothing preloaded', () => {
    render(<Showcase />);
    expect(film().muted).toBe(true);
    expect(film()).toHaveAttribute('preload', 'none');
    expect(film().poster).toMatch(/poster/);
  });

  it('plays and pauses', () => {
    render(<Showcase />);
    fireEvent.click(screen.getByRole('button', { name: 'Play the film' }));
    expect(HTMLMediaElement.prototype.play).toHaveBeenCalledOnce();
    fireEvent.click(screen.getByRole('button', { name: 'Pause the film' }));
    expect(screen.getByRole('button', { name: 'Play the film' })).toBeInTheDocument();
  });
});
