import { useId, type InputHTMLAttributes, type ReactNode } from 'react';
import { Icon } from '@/components/Icon';
import styles from './Field.module.css';

export type CheckboxProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> & {
  label: ReactNode;
};

/** Native checkbox with a custom-drawn box. The real input stays focusable and clickable. */
export function Checkbox({ label, id, className, ...rest }: CheckboxProps) {
  const generated = useId();
  const inputId = id ?? `checkbox-${generated.replace(/[^a-zA-Z0-9_-]/g, '')}`;

  return (
    <label htmlFor={inputId} className={[styles.checkbox, className].filter(Boolean).join(' ')}>
      <input id={inputId} type="checkbox" className={styles.checkboxInput} {...rest} />
      <span className={styles.checkboxBox} aria-hidden="true">
        <Icon name="check" size={14} strokeWidth={2.5} />
      </span>
      <span className={styles.checkboxLabel}>{label}</span>
    </label>
  );
}
