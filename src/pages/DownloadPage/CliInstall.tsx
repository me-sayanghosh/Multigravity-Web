import { CodeBlock } from '@/components/CodeBlock';
import type { OS } from '@/config/downloads';
import { cliSnippets } from '@/content/cliInstall';
import styles from './CliInstall.module.css';

/** The install command for one OS. */
export function CliInstall({ os }: { os: OS }) {
  return (
    <section className={styles.cli} aria-labelledby={`cli-${os}`}>
      <div className={styles.head}>
        <h3 id={`cli-${os}`} className="t-2xl">
          Install with one command
        </h3>
        <p className={styles.lead}>
          Installs the newest version, or updates the one you have, after checking its checksum.
        </p>
      </div>
      <div className={styles.snippets}>
        {cliSnippets(os).map((snippet) => (
          <CodeBlock key={snippet.title} title={snippet.title} code={snippet.code} prompt />
        ))}
      </div>
    </section>
  );
}
