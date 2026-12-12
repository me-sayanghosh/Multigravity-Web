import { describe, expect, it } from 'vitest';
import { formatShortcut } from './formatShortcut';

describe('formatShortcut', () => {
  it('keeps Mac symbols on macOS', () => {
    expect(formatShortcut('⌘ ⇧ O', 'mac')).toEqual(['⌘', '⇧', 'O']);
  });

  it('spells modifiers out elsewhere', () => {
    expect(formatShortcut('⌘ ⇧ O', 'windows')).toEqual(['Ctrl', 'Shift', 'O']);
    expect(formatShortcut('⌘ ,', null)).toEqual(['Ctrl', ',']);
  });

  it('leaves plain keys alone', () => {
    expect(formatShortcut('Y / N', 'linux')).toEqual(['Y', '/', 'N']);
  });
});
