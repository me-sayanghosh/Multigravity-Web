import { useState } from 'react';
import { Button } from '@/components/Button';
import { Icon } from '@/components/Icon';
import { useInstallDialog } from '@/components/InstallDialog';
import type { OS } from '@/config/downloads';
import { checkoutUrl, pricing, proCtaLabel, proPrice } from '@/config/pricing';
import { requirements } from '@/config/requirements';
import { latestRelease } from '@/config/releases';
import { usePlatform } from '@/hooks/usePlatform';
import styles from './DownloadSection.module.css';

/**
 * Plans and download. Where every Download button on the site lands: a Free card
 * (the main download, which opens the install pop-up) and a Pro card.
 * Pro opens Dodo Payments checkout once a product is set in config/pricing.ts;
 * until then its button says checkout is not open yet.
 */
export function DownloadSection() {
  const { os: detected } = usePlatform();
  const { open } = useInstallDialog();
  const os: OS = detected ?? 'mac';
  const [notice, setNotice] = useState(false);
  const price = proPrice();
  const buyUrl = checkoutUrl(window.location.origin);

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
          Try it free for 48 hours.
          <span className={styles.muted}>Then go Pro to keep going.</span>
        </h2>

        <div className={styles.ticket}>
          <div className={styles.free}>
            <h3 className="t-xl">{pricing.free.name}</h3>
            <p className={styles.price}>
              <span className={styles.currency}>$</span>
              <span className={styles.amount}>{pricing.free.price}</span>
              <span className={styles.per}>{pricing.free.per}</span>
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
              {price.was !== null && <span className={styles.offer}>{pricing.pro.offerLabel}</span>}
            </div>
            <p className={styles.price}>
              <span className={styles.currency}>$</span>
              <span className={styles.amount}>{price.amount}</span>
              <span className={styles.per}>{pricing.pro.per}</span>
              {price.was !== null && (
                <span className={styles.was}>
                  <span className="visually-hidden">Regular price </span>
                  <s>${price.was}</s>
                </span>
              )}
              {price.percentOff !== null && (
                <span className={styles.badge}>{price.percentOff}% off</span>
              )}
            </p>
            <p className={styles.note}>{pricing.pro.note}</p>
            <ul className={`${styles.list} ${styles.twoColumns}`} role="list">
              {pricing.pro.features.map((item) => (
                <li key={item}>
                  <Icon name="check" size={16} className={styles.proCheck} />
                  {item}
                </li>
              ))}
            </ul>
            <div className={styles.actionRow}>
              {buyUrl ? (
                <Button size="lg" href={buyUrl} newTab={false} className={styles.proCta}>
                  {proCtaLabel()}
                </Button>
              ) : (
                <Button size="lg" onClick={() => setNotice(true)} className={styles.proCta}>
                  {proCtaLabel()}
                </Button>
              )}
              <p className={styles.requirement}>
                {notice
                  ? 'Checkout is not open yet. Pro is coming soon.'
                  : 'Secure checkout by Dodo Payments. Your license key arrives by email.'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
