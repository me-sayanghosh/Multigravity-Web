import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react';
import { Link } from 'react-router';
import { isExternal } from '@/config/navigation';
import styles from './Button.module.css';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost';
export type ButtonSize = 'sm' | 'md' | 'lg';

type CommonProps = {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  /** Icon shown before the label (decorative; hidden from screen readers). */
  iconStart?: ReactNode;
  /** Icon shown after the label, e.g. a download or arrow icon. */
  iconEnd?: ReactNode;
  className?: string;
  children: ReactNode;
};

type AsButton = CommonProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, keyof CommonProps> & { href?: undefined };

type AsLink = CommonProps &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, keyof CommonProps> & {
    /** Internal route ("/download") renders a router Link; an absolute URL renders an <a>. */
    href: string;
    /** For external links: open in a new tab. Defaults to true. */
    newTab?: boolean;
  };

export type ButtonProps = AsButton | AsLink;

/**
 * Pill-shaped button.
 *   primary   ink fill, the main call to action
 *   secondary soft grey fill, for the second action next to a primary
 *   ghost     no fill, for low-emphasis actions
 *
 * Renders a <button>, or a link when `href` is given: a router <Link> for
 * internal routes, an <a> for absolute URLs and downloads.
 */
export function Button(props: ButtonProps) {
  const {
    variant = 'primary',
    size = 'md',
    fullWidth = false,
    iconStart,
    iconEnd,
    className,
    children,
    ...rest
  } = props;

  const classes = [
    styles.button,
    styles[variant],
    styles[size],
    fullWidth && styles.fullWidth,
    iconStart != null && styles.hasIconStart,
    iconEnd != null && styles.hasIconEnd,
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const content = (
    <>
      {iconStart != null && (
        <span className={styles.icon} aria-hidden="true">
          {iconStart}
        </span>
      )}
      <span className={styles.label}>{children}</span>
      {iconEnd != null && (
        <span className={styles.icon} aria-hidden="true">
          {iconEnd}
        </span>
      )}
    </>
  );

  if (rest.href !== undefined) {
    const { href, newTab = true, ...anchorProps } = rest as Omit<AsLink, keyof CommonProps>;
    const external = isExternal(href);

    // Internal route without a download attribute: client-side navigation.
    if (!external && anchorProps.download === undefined) {
      return (
        <Link to={href} className={classes} {...anchorProps}>
          {content}
        </Link>
      );
    }

    const opensNewTab = external && newTab && anchorProps.download === undefined;
    return (
      <a
        href={href}
        className={classes}
        target={opensNewTab ? '_blank' : undefined}
        rel={opensNewTab ? 'noopener noreferrer' : undefined}
        {...anchorProps}
      >
        {content}
      </a>
    );
  }

  const { type = 'button', ...buttonProps } = rest as Omit<AsButton, keyof CommonProps>;
  return (
    <button type={type} className={classes} {...buttonProps}>
      {content}
    </button>
  );
}
