import { PageHeader } from '@/components/PageHeader';
import { UseCaseGrid } from '@/components/UseCaseGrid';
import { useCases } from '@/content/useCases';
import { Seo } from '@/components/Seo';
import styles from './UseCasesPage.module.css';

/** /use-cases: every use case as a card. */
export function UseCasesPage() {
  return (
    <div className={styles.page}>
      <Seo path="/use-cases" />
      <PageHeader
        eyebrow="Use cases"
        title="However you work, every agent keeps moving"
        lead="See how developers use MultiGravity to run several agents at once, keep changes reviewable and stay in control."
      />
      <div className="container">
        <UseCaseGrid useCases={useCases} />
      </div>
    </div>
  );
}
