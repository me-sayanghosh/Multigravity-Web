import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router';
import { HomePage } from '@/pages/HomePage';
import { NotFoundPage } from '@/pages/NotFoundPage';

// Dev-only token preview. The import.meta.env.DEV guard lets Vite drop this
// chunk from production builds entirely.
const TokensPage = import.meta.env.DEV
  ? lazy(() => import('@/pages/TokensPage').then((m) => ({ default: m.TokensPage })))
  : null;

function App() {
  return (
    <Routes>
      <Route index element={<HomePage />} />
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
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

export default App;
