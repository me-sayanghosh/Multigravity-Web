import type { HTMLAttributes, ReactNode } from 'react';
import styles from './Card.module.css';

export type CardProps = HTMLAttributes<HTMLElement> & {
  /** Element to render. Use "article" for self-contained content, "li" inside lists. */
  as?: 'div' | 'article' | 'li' | 'section';
  /** Inner padding. "none" lets media run edge to edge. */
  padding?: 'none' | 'md' | 'lg';
  /** surface: soft grey fill. outline: white with a hairline border. */
  tone?: 'surface' | 'outline';
  /** Lift on hover, for cards that are wholly clickable. */
  interactive?: boolean;
  children: ReactNode;
};

/** Rounded content container used for features, use cases and download options. */
export function Card({
  as: Element = 'div',
  padding = 'lg',
  tone = 'surface',
  interactive = false,
  className,
  children,
  ...rest
}: CardProps) {
  const classes = [
    styles.card,
    styles[`padding-${padding}`],
    styles[tone],
    interactive && styles.interactive,
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <Element className={classes} {...rest}>
      {children}
    </Element>
  );
}
