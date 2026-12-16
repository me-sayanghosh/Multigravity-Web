import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { chapterAt, tour, TOUR_LENGTH } from '@/content/tour';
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

const current = () => screen.getByRole('button', { current: 'step' });
const film = () => screen.getByLabelText(/silent film/i) as HTMLVideoElement;

describe('Showcase', () => {
  it('starts on the first chapter, silent, with a poster and nothing preloaded', () => {
    render(<Showcase />);
    expect(current()).toHaveTextContent(tour[0]!.title);
    expect(screen.getByText(tour[0]!.caption)).toBeInTheDocument();
    expect(film().muted).toBe(true);
    expect(film()).toHaveAttribute('preload', 'none');
    expect(film().poster).toMatch(/poster/);
  });

  it('plays and pauses', () => {
    render(<Showcase />);
    fireEvent.click(screen.getByRole('button', { name: 'Play the tour' }));
    expect(HTMLMediaElement.prototype.play).toHaveBeenCalledOnce();
    fireEvent.click(screen.getByRole('button', { name: 'Pause the tour' }));
    expect(screen.getByRole('button', { name: 'Play the tour' })).toBeInTheDocument();
  });

  it('jumps to a chapter when it is picked, and plays from there', () => {
    render(<Showcase />);
    fireEvent.click(screen.getByRole('button', { name: tour[2]!.title }));
    expect(film().currentTime).toBe(tour[2]!.at);
    expect(current()).toHaveTextContent(tour[2]!.title);
    expect(screen.getByText(tour[2]!.caption)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Pause the tour' })).toBeInTheDocument();
  });
});

describe('chapterAt', () => {
  it('finds the chapter of any moment of the film', () => {
    expect(chapterAt(0)).toBe(0);
    tour.forEach((chapter, i) => expect(chapterAt(chapter.at)).toBe(i));
    expect(chapterAt(tour[1]!.at - 0.01)).toBe(0);
    expect(chapterAt(TOUR_LENGTH)).toBe(tour.length - 1);
  });
});
