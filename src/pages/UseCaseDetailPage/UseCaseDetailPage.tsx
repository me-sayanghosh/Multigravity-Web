import { useParams } from 'react-router';
import { screenshots } from '@/assets/screenshots';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { DownloadCta } from '@/components/DownloadCta';
import { MediaFrame } from '@/components/MediaFrame';
import { PageHeader } from '@/components/PageHeader';
import { Screenshot } from '@/components/Screenshot';
import { SectionHeading } from '@/components/SectionHeading';
import { UseCaseGrid } from '@/components/UseCaseGrid';
import { findUseCase, useCases } from '@/content/useCases';
import { usePlatform } from '@/hooks/usePlatform';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { Seo } from '@/components/Seo';
import styles from './UseCaseDetailPage.module.css';

/** /use-cases/:slug: one use case, its workflow, and the others. */
export function UseCaseDetailPage() {
  const { slug = '' } = useParams();
  const { os } = usePlatform();
  const useCase = findUseCase(slug);

  if (!useCase) return <NotFoundPage />;

  const others = useCases.filter((other) => other.slug !== useCase.slug);

  return (
    <div className={styles.page}>
      <Seo
        title={`${useCase.title} · Use cases`}
        description={useCase.summary}
        path={`/use-cases/${useCase.slug}`}
      />
      <PageHeader
        before={
          <Breadcrumbs
            items={[{ label: 'Use cases', href: '/use-cases' }, { label: useCase.title }]}
          />
        }
        title={useCase.title}
        lead={useCase.intro}
      >
        <DownloadCta os={os} size="lg" />
      </PageHeader>

      <div className="container">
        <MediaFrame aspectRatio="16 / 10" tone="inverse">
          <Screenshot
            shot={screenshots[useCase.media]}
            sizes="(min-width: 1440px) 1280px, 100vw"
            priority
            className={styles.screenshot}
          />
        </MediaFrame>
      </div>

      <section className={`container ${styles.section}`} aria-labelledby="workflow-title">
        <SectionHeading id="workflow-title" eyebrow="How it works" title="The workflow" size="md" />
        <ol className={styles.workflow}>
          {useCase.workflow.map((step) => (
            <li key={step.title} className={styles.step}>
              <h3 className="t-xl">{step.title}</h3>
              <p className={styles.description}>{step.description}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className={`container ${styles.section}`} aria-labelledby="others-title">
        <SectionHeading id="others-title" title="More use cases" size="sm" />
        <UseCaseGrid useCases={others} className={styles.others} />
      </section>
    </div>
  );
}
