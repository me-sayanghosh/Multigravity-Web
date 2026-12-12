import { Button } from '@/components/Button';
import { PageHeader } from '@/components/PageHeader';
import { site } from '@/config/site';
import styles from './PageError.module.css';

export type PageErrorProps = {
  error: Error;
  onRetry: () => void;
};

/** A page's code can fail to load after a deploy replaced its files. */
function isLoadFailure(error: Error): boolean {
  return /dynamically imported module|importing a module script|Loading chunk|Failed to fetch/i.test(
    error.message,
  );
}

/**
 * Friendly stand-in for a page that crashed or failed to load. The header and
 * footer stay, so the visitor can go elsewhere. Technical details are kept
 * out of sight; the console has them.
 */
export function PageError({ error, onRetry }: PageErrorProps) {
  const loadFailure = isLoadFailure(error);
  return (
    <div className={styles.error} role="alert">
      <PageHeader
        eyebrow={loadFailure ? 'Could not load this page' : 'Something went wrong'}
        title={loadFailure ? 'This page didn’t load.' : 'This page hit a problem.'}
        lead={
          loadFailure
            ? 'Your connection may have dropped, or the site was just updated. Reloading usually fixes it.'
            : 'It’s on our side, not yours. Try again, or head back to the home page.'
        }
        centered
      >
        <>
          {loadFailure ? (
            <Button onClick={() => window.location.reload()}>Reload the page</Button>
          ) : (
            <Button onClick={onRetry}>Try again</Button>
          )}
          <Button href="/" variant="secondary">
            Go to the home page
          </Button>
        </>
      </PageHeader>
      <p className={styles.help}>
        Still stuck? <a href={site.links.issues}>Report an issue</a>
      </p>
    </div>
  );
}
