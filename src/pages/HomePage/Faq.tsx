import { Accordion } from '@/components/Accordion';
import { SectionHeading } from '@/components/SectionHeading';
import { faq } from '@/content/faq';
import styles from './Faq.module.css';

/** Frequently asked questions, as an exclusive accordion. */
export function Faq() {
  return (
    <section id="faq" className={styles.faq} aria-labelledby="faq-title">
      <div className={`container ${styles.layout}`}>
        <SectionHeading id="faq-title" eyebrow="FAQ" title="Questions, answered" size="md" />
        <Accordion
          exclusive
          items={faq.map((item, index) => ({
            id: `faq-${index}`,
            title: item.question,
            content: <p>{item.answer}</p>,
          }))}
        />
      </div>
    </section>
  );
}
