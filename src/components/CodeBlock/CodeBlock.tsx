import { Icon } from '@/components/Icon';
import { useCopyToClipboard } from '@/hooks/useCopyToClipboard';
import styles from './CodeBlock.module.css';

export type CodeBlockProps = {
  /** The code or command. This exact text is what gets copied. */
  code: string;
  /** Label in the header, e.g. "macOS / Linux" or "PowerShell". */
  title?: string;
  /** Language hint, shown when there is no title (e.g. "bash"). */
  language?: string;
  /** Show a "$" prompt before each line. The prompt is not copied. */
  prompt?: boolean;
  /** What the copy button copies, used in its accessible name. Defaults to "code". */
  copyLabel?: string;
  className?: string;
};

/** Monospace code or shell snippet with a copy button. */
export function CodeBlock({
  code,
  title,
  language,
  prompt = false,
  copyLabel = 'code',
  className,
}: CodeBlockProps) {
  const { copied, copy } = useCopyToClipboard();
  const heading = title ?? language;
  const lines = code.split('\n');

  return (
    <div className={[styles.block, className].filter(Boolean).join(' ')}>
      <div className={styles.header}>
        {heading ? <span className={styles.title}>{heading}</span> : <span />}
        <button
          type="button"
          className={styles.copy}
          onClick={() => void copy(code)}
          aria-label={copied ? 'Copied' : `Copy ${copyLabel}`}
        >
          <Icon name={copied ? 'check' : 'copy'} size={16} />
          <span aria-hidden="true">{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>
      {/* Long commands scroll sideways, so keyboard users must be able to focus the block
          (WCAG 2.1.1; axe: scrollable-region-focusable). */}
      {/* eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex */}
      <pre className={styles.pre} tabIndex={0} aria-label={title ? `${title} command` : 'Command'}>
        <code className={styles.code} data-language={language}>
          {lines.map((line, i) => (
            <span key={i} className={styles.line}>
              {prompt && (
                <span className={styles.prompt} aria-hidden="true">
                  ${' '}
                </span>
              )}
              {line}
              {i < lines.length - 1 && '\n'}
            </span>
          ))}
        </code>
      </pre>
      <span className="visually-hidden" role="status" aria-live="polite">
        {copied ? 'Copied to clipboard' : ''}
      </span>
    </div>
  );
}
