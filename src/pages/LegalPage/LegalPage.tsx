import { ExternalLink } from '@/components/ExternalLink';
import { PageHeader } from '@/components/PageHeader';
import type { LegalDocument } from '@/content/legal';
import { antigravityTermsUrl } from '@/content/security';
import { Seo } from '@/components/Seo';
import styles from './LegalPage.module.css';

function formatDate(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

/** /privacy and /terms: a draft legal document in a reading column. */
export function LegalPage({ document }: { document: LegalDocument }) {
  return (
    <div className={styles.page}>
      <Seo title={document.title} description={document.lead} path={document.path} />
      <PageHeader
        eyebrow={
          <>
            Last updated <time dateTime={document.updated}>{formatDate(document.updated)}</time>
          </>
        }
        title={document.title}
        lead={document.lead}
      />
      <div className={`container ${styles.body}`}>
        <p className={styles.draft} role="note">
          <strong>Draft.</strong> This page describes how MultiGravity works today. It has not been
          reviewed as a legal document and will be replaced before the first public release.
        </p>
        {document.sections.map((section) => (
          <section key={section.title} className={styles.section}>
            <h2 className="t-2xl">{section.title}</h2>
            {section.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </section>
        ))}
        <p className={styles.related}>
          See also: <ExternalLink href={antigravityTermsUrl}>Google Antigravity terms</ExternalLink>
        </p>
      </div>
    </div>
  );
}
