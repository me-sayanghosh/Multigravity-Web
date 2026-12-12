import { Button } from '@/components/Button';
import { Icon, type IconName } from '@/components/Icon';
import { Reveal } from '@/components/Reveal';
import { Section } from '@/components/Section';
import { SectionHeading } from '@/components/SectionHeading';
import { securityHighlights } from '@/content/features';
import styles from './SecurityBand.module.css';

const icons: IconName[] = ['lock', 'shield', 'terminal', 'branch'];

/** Dark band with the security model in four points. */
export function SecurityBand() {
  return (
    <Section tone="inverse" inset aria-labelledby="security-title" className={styles.band}>
      <SectionHeading
        id="security-title"
        eyebrow="Security"
        title="Your accounts stay yours"
        lead="MultiGravity drives the official CLI from isolated profiles. It never sees a password or token, and the link to your phone is end-to-end encrypted."
        actions={
          <Button href="/security" variant="secondary" iconEnd={<Icon name="arrow-right" />}>
            How it works
          </Button>
        }
      />
      <ul className={styles.grid} role="list">
        {securityHighlights.map((item, index) => (
          <Reveal as="li" key={item.title} delay={index * 80} className={styles.item}>
            <span className={styles.icon} aria-hidden="true">
              <Icon name={icons[index % icons.length]!} />
            </span>
            <h3 className={`t-xl ${styles.title}`}>{item.title}</h3>
            <p className={styles.description}>{item.description}</p>
          </Reveal>
        ))}
      </ul>
    </Section>
  );
}
