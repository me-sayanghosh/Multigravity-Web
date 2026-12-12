import { ArchitectureDiagram } from '@/components/ArchitectureDiagram';
import { Button } from '@/components/Button';
import { DownloadCta } from '@/components/DownloadCta';
import { FeatureMedia, FeatureRow } from '@/components/FeatureRow';
import { Icon } from '@/components/Icon';
import { PageHeader } from '@/components/PageHeader';
import { SectionHeading } from '@/components/SectionHeading';
import { capabilities } from '@/content/capabilities';
import { features } from '@/content/features';
import { usePlatform } from '@/hooks/usePlatform';
import { Seo } from '@/components/Seo';
import styles from './ProductPage.module.css';

/** /product: what MultiGravity does, feature by feature. */
export function ProductPage() {
  const { os } = usePlatform();

  return (
    <div className={styles.page}>
      <Seo
        title="Product"
        description="Run Antigravity agents for each of your Google accounts side by side, with a git worktree per task, diff review, task queues and an encrypted phone companion."
        path="/product"
      />
      <PageHeader
        eyebrow="Product overview"
        title="A command center for every account you own"
        lead="MultiGravity runs Antigravity agents for each of your Google accounts side by side, keeps their work on separate branches, and lets you follow along from your phone."
      >
        <DownloadCta os={os} size="lg" />
        <Button href="/security" variant="secondary" size="lg">
          How it stays secure
        </Button>
      </PageHeader>

      <div className={`container ${styles.features}`}>
        {features.map((feature) => (
          <FeatureRow
            key={feature.id}
            feature={feature}
            headingLevel={2}
            anchor
            media={<FeatureMedia feature={feature} />}
          />
        ))}
      </div>

      <section
        id="architecture"
        className={`container ${styles.more}`}
        aria-labelledby="architecture-heading"
      >
        <SectionHeading
          id="architecture-heading"
          eyebrow="How it fits together"
          title="Your accounts stay on your machine"
          size="md"
        />
        <ArchitectureDiagram />
      </section>

      <section className={`container ${styles.more}`} aria-labelledby="capabilities-title">
        <SectionHeading
          id="capabilities-title"
          eyebrow="And more"
          title="The details that make it work"
          size="md"
        />
        <ul className={styles.grid} role="list">
          {capabilities.map((item) => (
            <li key={item.title} className={styles.card}>
              <span className={styles.icon}>
                <Icon name={item.icon} />
              </span>
              <h3 className="t-lg">{item.title}</h3>
              <p className={styles.description}>{item.description}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
