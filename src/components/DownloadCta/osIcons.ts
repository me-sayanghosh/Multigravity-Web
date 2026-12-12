import type { IconName } from '@/components/Icon';
import type { OS } from '@/config/downloads';

/** Brand icon for each OS, shared by every OS-specific control. */
export const osIcons: Record<OS, IconName> = { mac: 'apple', windows: 'windows', linux: 'linux' };
