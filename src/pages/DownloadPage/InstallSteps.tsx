import { CodeBlock } from '@/components/CodeBlock';
import type { OS } from '@/config/downloads';
import { installGuides } from '@/content/install';
import styles from './InstallSteps.module.css';

/** Numbered install steps for one OS, with commands where there are any. */
export function InstallSteps({ os }: { os: OS }) {
  const guides = installGuides(os);

  return (
    <section className={styles.install} aria-labelledby={`install-${os}`}>
      <h3 id={`install-${os}`} className="t-2xl">
        Install
      </h3>
      <div className={styles.guides} data-count={guides.length}>
        {guides.map((guide) => (
          <div key={guide.label ?? os} className={styles.guide}>
            {guide.label && <h4 className={`t-lg ${styles.label}`}>{guide.label}</h4>}
            <ol className={styles.steps}>
              {guide.steps.map((step) => (
                <li key={step.title} className={styles.step}>
                  <p className={styles.title}>{step.title}</p>
                  <p className={styles.description}>{step.description}</p>
                  {step.command && (
                    <CodeBlock
                      code={step.command}
                      title="Terminal"
                      prompt
                      className={styles.code}
                    />
                  )}
                </li>
              ))}
            </ol>
          </div>
        ))}
      </div>
    </section>
  );
}
