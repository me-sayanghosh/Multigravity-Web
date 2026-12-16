import { Button } from '@/components/Button';
import { DownloadCta } from '@/components/DownloadCta';
import { Icon, type IconName } from '@/components/Icon';
import { Reveal } from '@/components/Reveal';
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
      'Install it, sign in once per account, and start. Everything runs on your machine.',
    points: [
      'macOS, Windows and Linux',
      'Works with the Antigravity CLI you already have',
      'No account with us',
    ],
  },
  {
    icon: 'terminal',
    title: 'Stay up to date',
    description:
      'Updates install from inside the app, and only with a valid signature. Read what changed in every version.',
    points: [
      'Signed, checksum-verified updates',
      'Release notes for every version',
      'Nothing to configure',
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
          Your machine. Your accounts. Your rules.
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
                    href="/releases"
                    variant="secondary"
                    iconEnd={<Icon name="arrow-right" />}
                  >
                    Watch releases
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
