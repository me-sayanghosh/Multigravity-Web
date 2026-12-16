import { useState } from 'react';
import { Button } from '@/components/Button';
import { Icon } from '@/components/Icon';
import { useInstallDialog } from '@/components/InstallDialog';
import type { OS } from '@/config/downloads';
import { pricing, proCtaLabel, type Billing } from '@/config/pricing';
import { requirements } from '@/config/requirements';
import { latestRelease } from '@/config/releases';
import { usePlatform } from '@/hooks/usePlatform';
import styles from './DownloadSection.module.css';

/**
 * "Free for good." Where every Download button on the site lands: a Free card
 * (the main download, which opens the install pop-up) and a Pro card.
 * Pro is front end only: its button is not connected to any checkout yet.
 */
export function DownloadSection() {
  const { os: detected } = usePlatform();
  const { open } = useInstallDialog();
  const os: OS = detected ?? 'mac';
  const [billing, setBilling] = useState<Billing>('monthly');
  const [notice, setNotice] = useState(false);
  const plan = pricing.pro.prices[billing];

  return (
    <section
      id="download"
      tabIndex={-1}
      className={styles.section}
      data-theme="inverse"
      aria-labelledby="download-title"
    >
      <div className="container">
        <h2 id="download-title" className={`t-5xl ${styles.title}`}>
          Free for good.
          <span className={styles.muted}>Pro when you want more.</span>
        </h2>

        <div className={styles.ticket}>
          <div className={styles.free}>
            <h3 className="t-xl">{pricing.free.name}</h3>
            <p className={styles.price}>
              <span className={styles.currency}>$</span>
              <span className={styles.amount}>{pricing.free.price}</span>
              <span className={styles.per}>for good</span>
            </p>
            <p className={styles.note}>{pricing.free.note}</p>
            <ul className={styles.list} role="list">
              {pricing.free.features.map((item) => (
                <li key={item}>
                  <Icon name="check" size={16} />
                  {item}
                </li>
              ))}
            </ul>
            <div className={styles.actionRow}>
              <Button
                variant="primary"
                size="lg"
                aria-haspopup="dialog"
                onClick={() => open(os)}
                className={styles.cta}
              >
                Download free
              </Button>
              <p className={styles.requirement}>
                Version {latestRelease.version}
                <br />
                {requirements[os].summary}
              </p>
            </div>
          </div>

          <div className={styles.pro}>
            <div className={styles.proHead}>
              <h3 className="t-xl">{pricing.pro.name}</h3>
              <div className={styles.toggle} role="group" aria-label="Billing">
                {(['once', 'monthly'] as const).map((value) => (
                  <button
                    key={value}
                    type="button"
                    className={styles.toggleButton}
                    aria-pressed={billing === value}
                    onClick={() => {
                      setBilling(value);
                      setNotice(false);
                    }}
                  >
                    {value === 'once' ? 'Once' : 'Monthly'}
                  </button>
                ))}
              </div>
            </div>
            <p className={styles.price}>
              <span className={styles.currency}>$</span>
              <span className={styles.amount}>{plan.amount}</span>
              <span className={styles.per}>{plan.per}</span>
            </p>
            <p className={styles.note}>{plan.note}</p>
            <ul className={`${styles.list} ${styles.twoColumns}`} role="list">
              {pricing.pro.features.map((item) => (
                <li key={item}>
                  <Icon name="check" size={16} className={styles.proCheck} />
                  {item}
                </li>
              ))}
            </ul>
            <div className={styles.actionRow}>
              <Button size="lg" onClick={() => setNotice(true)} className={styles.proCta}>
                {proCtaLabel(billing)}
              </Button>
              <p className={styles.requirement}>
                {notice
                  ? 'Checkout is not open yet. Pro is coming soon.'
                  : 'Every Pro feature is on for your first 48 hours.'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
