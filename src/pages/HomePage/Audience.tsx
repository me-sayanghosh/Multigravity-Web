import { Button } from '@/components/Button';
import { DownloadCta } from '@/components/DownloadCta';
import { Icon, type IconName } from '@/components/Icon';
import { Reveal } from '@/components/Reveal';
import { site } from '@/config/site';
import { usePlatform } from '@/hooks/usePlatform';
import styles from './Audience.module.css';

type Option = {
  icon: IconName;
  title: string;
  description: string;
  points: string[];
};

const options: [Option, Option] = [
  {
    icon: 'download',
    title: 'Just the desktop app',
    description:
      'Install it, sign in once per account, and start. Everything runs on your machine; the phone companion is optional.',
    points: [
      'macOS, Windows and Linux',
      'Works with the Antigravity CLI you already have',
      'No account with us',
    ],
  },
  {
    icon: 'terminal',
    title: 'Your own relay',
    description:
      'Run the relay yourself: a small, stateless container that only ever forwards ciphertext. Or skip it and connect over Tailscale.',
    points: [
      'One Docker image with a health check',
      'Zero plaintext, nothing stored',
      'Or go direct over Tailscale, no relay at all',
    ],
  },
];

/** Two ways to set MultiGravity up: on its own, or with infrastructure you control. */
export function Audience() {
  const { os } = usePlatform();

  return (
    <section className={styles.audience} aria-labelledby="audience-title">
      <div className="container">
        <h2 id="audience-title" className={`t-4xl ${styles.heading}`}>
          Your machine. Your relay. Your rules.
        </h2>
        <div className={styles.grid}>
          {options.map((option, index) => (
            <Reveal key={option.title} delay={index * 100} className={styles.card}>
              <span className={styles.icon} aria-hidden="true">
                <Icon name={option.icon} />
              </span>
              <h3 className="t-2xl">{option.title}</h3>
              <p className={styles.description}>{option.description}</p>
              <ul className={styles.points} role="list">
                {option.points.map((point) => (
                  <li key={point}>
                    <Icon name="check" size={18} className={styles.check} />
                    {point}
                  </li>
                ))}
              </ul>
              <div className={styles.action}>
                {index === 0 ? (
                  <DownloadCta os={os} />
                ) : (
                  <Button
                    href={site.links.relayHosting}
                    variant="secondary"
                    iconEnd={<Icon name="arrow-up-right" />}
                  >
                    Relay hosting guide
                  </Button>
                )}
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
