import { CodeBlock } from '@/components/CodeBlock';
import type { OS } from '@/config/downloads';
import { cliSnippets } from '@/content/cliInstall';
import styles from './CliInstall.module.css';

/** "Prefer the terminal?" commands for one OS. */
export function CliInstall({ os }: { os: OS }) {
  return (
    <section className={styles.cli} aria-labelledby={`cli-${os}`}>
      <div className={styles.head}>
        <h3 id={`cli-${os}`} className="t-2xl">
          Prefer the terminal?
        </h3>
        <p className={styles.lead}>Fetch the same release files from the command line.</p>
      </div>
      <div className={styles.snippets}>
        {cliSnippets(os).map((snippet) => (
          <CodeBlock key={snippet.title} title={snippet.title} code={snippet.code} prompt />
        ))}
      </div>
    </section>
  );
}
