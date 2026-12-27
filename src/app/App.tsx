import { lazy } from 'react';
import { Route, Routes } from 'react-router';
import { AppLayout } from '@/layout';
import { HomePage } from '@/pages/HomePage';

// Every page but the home page loads on demand (AppLayout shows PageLoading).
const DownloadPage = lazy(() =>
  import('@/pages/DownloadPage').then((m) => ({ default: m.DownloadPage })),
);
const ProductPage = lazy(() =>
  import('@/pages/ProductPage').then((m) => ({ default: m.ProductPage })),
);
const ReleasesPage = lazy(() =>
  import('@/pages/ReleasesPage').then((m) => ({ default: m.ReleasesPage })),
);
const SecurityPage = lazy(() =>
  import('@/pages/SecurityPage').then((m) => ({ default: m.SecurityPage })),
);
const UseCasesPage = lazy(() =>
  import('@/pages/UseCasesPage').then((m) => ({ default: m.UseCasesPage })),
);
const UseCaseDetailPage = lazy(() =>
  import('@/pages/UseCaseDetailPage').then((m) => ({ default: m.UseCaseDetailPage })),
);
const PrivacyPage = lazy(() =>
  import('@/pages/LegalPage').then((m) => ({ default: m.PrivacyPage })),
);
const TermsPage = lazy(() => import('@/pages/LegalPage').then((m) => ({ default: m.TermsPage })));
const BuyPage = lazy(() => import('@/pages/CheckoutPages').then((m) => ({ default: m.BuyPage })));
const ThanksPage = lazy(() =>
  import('@/pages/CheckoutPages').then((m) => ({ default: m.ThanksPage })),
);
const NotFoundPage = lazy(() =>
  import('@/pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage })),
);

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
        <Route path="/privacy" element={<PrivacyPage />} />
        <Route path="/terms" element={<TermsPage />} />
        <Route path="/releases" element={<ReleasesPage />} />
        <Route path="/buy" element={<BuyPage />} />
        <Route path="/thanks" element={<ThanksPage />} />
        <Route path="/use-cases" element={<UseCasesPage />} />
        <Route path="/use-cases/:slug" element={<UseCaseDetailPage />} />
        {TokensPage && <Route path="/_tokens" element={<TokensPage />} />}
        {UiPage && <Route path="/_ui" element={<UiPage />} />}
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}

export default App;
