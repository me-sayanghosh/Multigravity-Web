import type { OS } from '@/config/downloads';

const nonMac: Record<string, string> = { '⌘': 'Ctrl', '⇧': 'Shift', '⌥': 'Alt' };

/**
 * Splits a shortcut written in Mac notation ("⌘ ⇧ O") into keys, translated
 * for the visitor's OS: Ctrl / Shift / Alt everywhere but macOS.
 */
export function formatShortcut(keys: string, os: OS | null): string[] {
  const parts = keys.split(' ').filter(Boolean);
  return os === 'mac' ? parts : parts.map((key) => nonMac[key] ?? key);
}
