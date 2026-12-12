import { useLocation, useNavigate } from 'react-router';
import type { OS } from '@/config/downloads';
import { usePlatform } from '@/hooks/usePlatform';

export const platforms: OS[] = ['mac', 'windows', 'linux'];

export function isOS(value: string): value is OS {
  return (platforms as string[]).includes(value);
}

/**
 * The selected OS. The URL hash (#mac, #windows, #linux) wins, so links from
 * other pages and Back/Forward work; otherwise the detected OS, else macOS.
 */
export function useSelectedOS(): [OS, (os: OS) => void] {
  const { hash } = useLocation();
  const navigate = useNavigate();
  const { os: detected } = usePlatform();
  const fromHash = hash.slice(1);
  const selected: OS = isOS(fromHash) ? fromHash : (detected ?? 'mac');

  const select = (os: OS) =>
    navigate(
      { hash: `#${os}` },
      { replace: true, preventScrollReset: true, state: { preserveScroll: true } },
    );

  return [selected, select];
}
