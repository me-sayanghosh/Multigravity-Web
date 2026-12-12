import type { SVGProps } from 'react';
import { icons, type IconName } from './icons';

export type IconProps = Omit<SVGProps<SVGSVGElement>, 'children'> & {
  name: IconName;
  /** Width and height in px. Defaults to 20. */
  size?: number;
  /**
   * Accessible name. Leave it out for decorative icons next to visible text
   * (the icon is then hidden from screen readers).
   */
  label?: string;
};

/** Inline SVG icon that inherits the current text colour. */
export function Icon({ name, size = 20, label, ...rest }: IconProps) {
  const icon = icons[name];
  const paint =
    icon.kind === 'stroke'
      ? {
          fill: 'none',
          stroke: 'currentColor',
          strokeWidth: 1.75,
          strokeLinecap: 'round' as const,
          strokeLinejoin: 'round' as const,
        }
      : { fill: 'currentColor' };

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      focusable="false"
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      {...paint}
      {...rest}
    >
      {icon.body}
    </svg>
  );
}
