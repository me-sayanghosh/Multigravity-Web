import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router';
import { AppLayout } from '@/layout';
import { DownloadPage } from '@/pages/DownloadPage';
import { HomePage } from '@/pages/HomePage';
import { privacy, terms } from '@/content/legal';
import { LegalPage } from '@/pages/LegalPage';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { ProductPage } from '@/pages/ProductPage';
import { ReleasesPage } from '@/pages/ReleasesPage';
import { SecurityPage } from '@/pages/SecurityPage';
import { UseCaseDetailPage } from '@/pages/UseCaseDetailPage';
import { UseCasesPage } from '@/pages/UseCasesPage';

// Dev-only preview pages. The import.meta.env.DEV guard lets Vite drop these
// chunks from production builds entirely.
const TokensPage = import.meta.env.DEV
  ? lazy(() => import('@/pages/TokensPage').then((m) => ({ default: m.TokensPage })))
  : null;
const UiPage = import.meta.env.DEV
  ? lazy(() => import('@/pages/UiPage').then((m) => ({ default: m.UiPage })))
  : null;

function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<HomePage />} />
        <Route path="/product" element={<ProductPage />} />
        <Route path="/download" element={<DownloadPage />} />
        <Route path="/security" element={<SecurityPage />} />
        <Route path="/privacy" element={<LegalPage document={privacy} />} />
        <Route path="/terms" element={<LegalPage document={terms} />} />
        <Route path="/releases" element={<ReleasesPage />} />
        <Route path="/use-cases" element={<UseCasesPage />} />
        <Route path="/use-cases/:slug" element={<UseCaseDetailPage />} />
        {TokensPage && (
          <Route
            path="/_tokens"
            element={
              <Suspense fallback={null}>
                <TokensPage />
              </Suspense>
            }
          />
        )}
        {UiPage && (
          <Route
            path="/_ui"
            element={
              <Suspense fallback={null}>
                <UiPage />
              </Suspense>
            }
          />
        )}
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}

export default App;
