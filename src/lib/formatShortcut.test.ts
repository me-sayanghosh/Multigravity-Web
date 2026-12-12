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

  it('leaves plain keys alone, including slash', () => {
    expect(formatShortcut('Y or N', 'linux')).toEqual(['Y', 'or', 'N']);
    expect(formatShortcut('⌘ /', 'windows')).toEqual(['Ctrl', '/']);
  });
});
