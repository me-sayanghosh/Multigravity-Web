import { Audience } from './Audience';
import { ClosingDownload } from './ClosingDownload';
import { Faq } from './Faq';
import { Features } from './Features';
import { Hero } from './Hero';
import { IconArc } from './IconArc';
import { Intro } from './Intro';
import { SecurityBand } from './SecurityBand';
import { Shortcuts } from './Shortcuts';
import { Showcase } from './Showcase';
import { StayInSync } from './StayInSync';
import { UseCases } from './UseCases';
import { JsonLd, Seo, softwareApplication } from '@/components/Seo';

/**
 * Home page. Sections, top to bottom:
 *   hero · showcase · icon arc · intro · features · security · use cases ·
 *   shortcuts · audience · faq · newsletter · closing download
 * Each section lives in its own file in this folder.
 */
export function HomePage() {
  return (
    <div>
      <Seo path="/" />
      <JsonLd data={softwareApplication()} />
      <Hero />
      <Showcase />
      <IconArc />
      <Intro />
      <Features />
      <SecurityBand />
      <UseCases />
      <Shortcuts />
      <Audience />
      <Faq />
      <StayInSync />
      <ClosingDownload />
    </div>
  );
}
