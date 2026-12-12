import { SectionHeading } from '@/components/SectionHeading';
import { UseCaseGrid } from '@/components/UseCaseGrid';
import { useCases } from '@/content/useCases';
import styles from './UseCases.module.css';

export function UseCases() {
  return (
    <section className={styles.useCases} aria-labelledby="use-cases-title">
      <div className="container">
        <SectionHeading
          id="use-cases-title"
          eyebrow="Use cases"
          title="Built for developers"
          lead="However you work, MultiGravity keeps every agent moving and every change reviewable."
        />
        <UseCaseGrid useCases={useCases} className={styles.grid} />
      </div>
    </section>
  );
}
