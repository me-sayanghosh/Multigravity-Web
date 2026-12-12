import { useState, type FormEvent } from 'react';
import { Button } from '@/components/Button';
import { TextField } from '@/components/Field';
import { Icon } from '@/components/Icon';
import { newsletter } from '@/config/newsletter';
import { site } from '@/config/site';
import styles from './StayInSync.module.css';

type Status = 'idle' | 'sending' | 'done' | 'failed';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export type StayInSyncProps = {
  /** Signup URL; defaults to the configured one. Null shows the release feeds instead. */
  endpoint?: string | null;
};

/** "Stay in sync": release news by email when a signup endpoint exists, else the release feeds. */
export function StayInSync({ endpoint = newsletter.endpoint }: StayInSyncProps) {
  return (
    <section className={styles.section} aria-labelledby="sync-title">
      <div className="container">
        <div className={styles.panel}>
          <div className={styles.copy}>
            <h2 id="sync-title" className="t-3xl">
              Stay in sync
            </h2>
            <p className={styles.lead}>
              {endpoint
                ? 'An email when a new version ships. Nothing else.'
                : 'Follow new releases on GitHub or in your feed reader.'}
            </p>
          </div>
          {endpoint ? <SignupForm endpoint={endpoint} /> : <ReleaseFeeds />}
        </div>
      </div>
    </section>
  );
}

function ReleaseFeeds() {
  return (
    <div className={styles.feeds}>
      <Button href={site.links.releases} iconStart={<Icon name="github" />}>
        Watch releases on GitHub
      </Button>
      <Button href={`${site.repo.url}/releases.atom`} variant="secondary">
        Release feed (Atom)
      </Button>
    </div>
  );
}

function SignupForm({ endpoint }: { endpoint: string }) {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState<string | null>(null);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!EMAIL.test(email.trim())) {
      setError('Enter an email address like name@example.com.');
      return;
    }
    setError(null);
    setStatus('sending');
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim() }),
      });
      setStatus(response.ok ? 'done' : 'failed');
    } catch {
      setStatus('failed');
    }
  };

  if (status === 'done') {
    return (
      <p className={styles.success} role="status">
        <Icon name="check" />
        Thanks. We will email you when a new version ships.
      </p>
    );
  }

  return (
    <form className={styles.form} onSubmit={submit} noValidate>
      <TextField
        label="Email address"
        hideLabel
        type="email"
        name="email"
        autoComplete="email"
        placeholder="you@example.com"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        error={error ?? (status === 'failed' ? 'That did not go through. Try again.' : undefined)}
        className={styles.field}
      />
      <Button type="submit" disabled={status === 'sending'}>
        {status === 'sending' ? 'Subscribing…' : 'Subscribe'}
      </Button>
    </form>
  );
}
