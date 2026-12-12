import { terms } from '@/content/legal';
import { LegalPage } from './LegalPage';

/** /terms. Its own module so the text loads with the route, not the main bundle. */
export function TermsPage() {
  return <LegalPage document={terms} />;
}
