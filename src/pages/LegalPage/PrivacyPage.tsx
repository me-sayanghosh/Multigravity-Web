import { privacy } from '@/content/legal';
import { LegalPage } from './LegalPage';

/** /privacy. Its own module so the text loads with the route, not the main bundle. */
export function PrivacyPage() {
  return <LegalPage document={privacy} />;
}
