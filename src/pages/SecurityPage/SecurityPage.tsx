import { ArchitectureDiagram } from '@/components/ArchitectureDiagram';
import { ExternalLink } from '@/components/ExternalLink';
import { Icon } from '@/components/Icon';
import { PageHeader } from '@/components/PageHeader';
import { Section } from '@/components/Section';
import { site } from '@/config/site';
import { securityHighlights } from '@/content/features';
import { antigravityTermsUrl, guardrails, securityTopics } from '@/content/security';
import { Seo } from '@/components/Seo';
import styles from './SecurityPage.module.css';

/** /security: how accounts, folders and the phone link are protected. */
export function SecurityPage() {
  return (
    <div className={styles.page}>
      <Seo
        title="Security"
        description="How MultiGravity keeps each Google account isolated, keeps agents inside your folders, and encrypts the link to your phone end to end."
        path="/security"
      />
      <PageHeader
        eyebrow="Security"
        title="Your accounts stay yours"
        lead="MultiGravity runs on your machine, never touches your Google credentials, and keeps the link to your phone end-to-end encrypted."
      />

      <div className="container">
        <ul className={styles.highlights} role="list">
          {securityHighlights.map((item) => (
            <li key={item.title} className={styles.highlight}>
              <Icon name="shield" />
              <h2 className="t-lg">{item.title}</h2>
              <p>{item.description}</p>
            </li>
          ))}
        </ul>
      </div>

      <div className={`container ${styles.topics}`}>
        {securityTopics.map((topic) => (
          <section
            key={topic.id}
            id={topic.id}
            className={styles.topic}
            aria-labelledby={`${topic.id}-title`}
          >
            <div className={styles.topicHead}>
              <h2 id={`${topic.id}-title`} className="t-3xl">
                {topic.title}
              </h2>
              <p className={styles.lead}>{topic.lead}</p>
            </div>
            <ul className={styles.points} role="list">
              {topic.points.map((point) => (
                <li key={point}>
                  <Icon name="check" className={styles.check} />
                  {point}
                </li>
              ))}
            </ul>
            {topic.id === 'data' && (
              <div className={styles.diagram}>
                <ArchitectureDiagram />
              </div>
            )}
          </section>
        ))}
      </div>

      <Section tone="container" inset aria-labelledby="terms-title" className={styles.terms}>
        <div className={styles.termsLayout}>
          <div className={styles.topicHead}>
            <h2 id="terms-title" className="t-3xl">
              Using Antigravity the way it’s meant to be used
            </h2>
            <p className={styles.lead}>
              MultiGravity is built around these rules. You are still responsible for following
              Google’s Antigravity terms and for what your agents do.
            </p>
            <ExternalLink href={antigravityTermsUrl}>Antigravity terms of service</ExternalLink>
          </div>
          <ul className={styles.points} role="list">
            {guardrails.map((rule) => (
              <li key={rule}>
                <Icon name="check" className={styles.check} />
                {rule}
              </li>
            ))}
          </ul>
        </div>
      </Section>

      <section className={`container ${styles.report}`} aria-labelledby="report-title">
        <h2 id="report-title" className="t-2xl">
          Found a vulnerability?
        </h2>
        <p className={styles.lead}>
          Please report it privately through a GitHub security advisory rather than a public issue.
        </p>
        <ExternalLink href={`${site.repo.url}/security/advisories/new`}>
          Report a vulnerability
        </ExternalLink>
      </section>
    </div>
  );
}
