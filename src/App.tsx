import { lazy, Suspense, useEffect, useState } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { ErrorBoundary } from './components/ErrorBoundary';
import { seedIfNeeded } from './lib/seed';
import Home from './pages/Home';

const Dashboard = lazy(() => import('./pages/Dashboard'));
const Timeline = lazy(() => import('./pages/Timeline'));
const Checklist = lazy(() => import('./pages/Checklist'));
const Practice = lazy(() => import('./pages/Practice'));
const Logs = lazy(() => import('./pages/Logs'));
const Estimator = lazy(() => import('./pages/Estimator'));
const Course = lazy(() => import('./pages/Course'));
const Facts = lazy(() => import('./pages/Facts'));
const Medical = lazy(() => import('./pages/Medical'));
const Study = lazy(() => import('./pages/Study'));
const Health = lazy(() => import('./pages/Health'));
const Review = lazy(() => import('./pages/Review'));
const SettingsPage = lazy(() => import('./pages/Settings'));
const NotFound = lazy(() => import('./pages/NotFound'));

function Loading() {
  return (
    <div role="status" aria-live="polite" className="py-16 text-center text-sm text-muted">
      Loading…
    </div>
  );
}

export default function App() {
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    seedIfNeeded()
      .then(() => setReady(true))
      .catch((e: unknown) => setError(e instanceof Error ? e.message : String(e)));
  }, []);

  if (error)
    return (
      <div role="alert" className="p-8 text-danger">
        Could not open local storage: {error}. Private browsing modes can block IndexedDB.
      </div>
    );

  return (
    <BrowserRouter>
      <Layout>
        <ErrorBoundary>
          {!ready ? (
            <Loading />
          ) : (
            <Suspense fallback={<Loading />}>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/timeline" element={<Timeline />} />
                <Route path="/checklist" element={<Checklist />} />
                <Route path="/practice" element={<Practice />} />
                <Route path="/practice/:drill" element={<Practice />} />
                <Route path="/logs" element={<Logs />} />
                <Route path="/estimator" element={<Estimator />} />
                <Route path="/course" element={<Course />} />
                <Route path="/course/:moduleId" element={<Course />} />
                <Route path="/facts" element={<Facts />} />
                <Route path="/medical" element={<Medical />} />
                <Route path="/study" element={<Study />} />
                <Route path="/health" element={<Health />} />
                <Route path="/review" element={<Review />} />
                <Route path="/settings" element={<SettingsPage />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </Suspense>
          )}
        </ErrorBoundary>
      </Layout>
    </BrowserRouter>
  );
}
