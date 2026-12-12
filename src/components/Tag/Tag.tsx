import type { HTMLAttributes, ReactNode } from 'react';
import styles from './Tag.module.css';

export type TagProps = HTMLAttributes<HTMLSpanElement> & {
  /** Optional icon before the text (decorative). */
  icon?: ReactNode;
  children: ReactNode;
};

/** Soft grey label for categories, file formats and versions (e.g. ".dmg", "v1.1.0"). */
export function Tag({ icon, className, children, ...rest }: TagProps) {
  return (
    <span className={[styles.tag, className].filter(Boolean).join(' ')} {...rest}>
      {icon != null && (
        <span className={styles.icon} aria-hidden="true">
          {icon}
        </span>
      )}
      {children}
    </span>
  );
}
