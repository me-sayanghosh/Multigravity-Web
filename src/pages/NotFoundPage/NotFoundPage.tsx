import { Antigravity, BRAND_PARTICLE_COLORS } from '@/components/Antigravity';
import { Button } from '@/components/Button';
import { Icon } from '@/components/Icon';
import { Seo } from '@/components/Seo';
import styles from './NotFoundPage.module.css';
import { useLocation } from 'react-router';

/** Any unknown route: a short message over the particle field, and ways back. */
export function NotFoundPage() {
  const { pathname } = useLocation();
  return (
    <section className={styles.notFound} aria-labelledby="not-found-title">
      <Seo title="Page not found" path={pathname} noindex />
      <Antigravity fill lightMode colors={BRAND_PARTICLE_COLORS} />
      <div className={`container ${styles.inner}`}>
        <p className={styles.code} aria-hidden="true">
          404
        </p>
        <h1 id="not-found-title" className="t-5xl">
          Page not found
        </h1>
        <p className={`t-lg ${styles.lead}`}>
          This page drifted out of orbit. It may have moved, or the link may be mistyped.
        </p>
        <div className={styles.actions}>
          <Button
            href="/"
            size="lg"
            iconStart={<Icon name="arrow-right" className={styles.back} />}
          >
            Back to home
          </Button>
          <Button href="/download" variant="secondary" size="lg">
            Download MultiGravity
          </Button>
        </div>
      </div>
    </section>
  );
}
