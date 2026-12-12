import { Badge } from '@/components/Badge';
import { ExternalLink } from '@/components/ExternalLink';
import { PageHeader } from '@/components/PageHeader';
import {
  formatReleaseDate,
  IS_SHOWCASE,
  latestRelease,
  releases,
  releaseUrl,
} from '@/config/releases';
import { site } from '@/config/site';
import { changelogFor } from '@/content/changelog';
import { Seo } from '@/components/Seo';
import { ChangelogEntry } from './ChangelogEntry';
import { ReleaseDownloads } from './ReleaseDownloads';
import styles from './ReleasesPage.module.css';

function ReleaseNotes({ version }: { version: string }) {
  const entry = changelogFor(version);
  return entry ? <ChangelogEntry entry={entry} /> : null;
}

export type ReleasesPageProps = {
  /** Release files are not published yet; defaults to IS_SHOWCASE. */
  showcase?: boolean;
};

/** /releases: every version, newest first, with its files. */
export function ReleasesPage({ showcase = IS_SHOWCASE }: ReleasesPageProps) {
  return (
    <div className={styles.page}>
      <Seo
        title="Releases"
        description="Every MultiGravity release with its changelog and downloads for macOS, Windows and Linux."
        path="/releases"
      />
      <PageHeader
        eyebrow="Releases"
        title="What’s new in MultiGravity"
        lead="Every release, newest first, with its downloads for macOS, Windows and Linux."
      >
        <ExternalLink href={`${site.repo.url}/releases.atom`} className={styles.feed}>
          Follow releases (Atom feed)
        </ExternalLink>
      </PageHeader>

      <div className={`container ${styles.list}`}>
        {showcase && (
          <p className={styles.showcase}>
            <strong>Preview.</strong> These releases are not published on GitHub yet, so the file
            names below are not links.
          </p>
        )}
        {releases.map((release) => (
          <article
            key={release.version}
            id={`v${release.version}`}
            className={styles.release}
            aria-labelledby={`release-${release.version}`}
          >
            <div className={styles.meta}>
              <h2 id={`release-${release.version}`} className="t-3xl">
                {release.version}
              </h2>
              <time dateTime={release.date} className={styles.date}>
                {formatReleaseDate(release)}
              </time>
              {release.version === latestRelease.version && <Badge tone="accent">Latest</Badge>}
            </div>
            <div className={styles.body}>
              <ReleaseNotes version={release.version} />
              <ReleaseDownloads release={release} showcase={showcase} />
              {!showcase && (
                <ExternalLink href={releaseUrl(release)} className={styles.notes}>
                  Release on GitHub
                </ExternalLink>
              )}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
