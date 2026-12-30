import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, Outlet, Link as RouterLink } from 'react-router-dom';

import HomePage from './pages/Home';
import Navbar from './components/Navbar/Navbar';
import Footer from './components/Footer/Footer';
import CommandPalette from './components/CommandPalette/CommandPalette';
import { useSeo } from './hooks/useSeo';

const UtilitiesPage = lazy(() => import('./pages/UtilitiesPage'));
const NotesPage = lazy(() => import('./pages/NotesPage'));
const NoteDetailPage = lazy(() => import('./pages/NoteDetailPage'));
const CvPage = lazy(() => import('./pages/CvPage'));

const RouteFallback: React.FC = () => (
  <div className="py-24 text-center space-y-3" role="status" aria-live="polite">
    <div className="inline-block h-7 w-7 rounded-full border-2 border-[#1f4eff] border-t-transparent animate-spin" />
    <p className="text-xs font-mono-meta uppercase tracking-[0.1em] text-[#888880]">Loading…</p>
  </div>
);

const AppLayout: React.FC = () => {
  return (
    <div className="flex flex-col min-h-screen swiss-bg text-[#111111]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-[200] focus:px-4 focus:py-2 focus:rounded-full focus:bg-[#111111] focus:text-white focus:text-xs focus:font-mono-meta"
      >
        Skip to content
      </a>
      <Navbar />
      <main
        id="main-content"
        className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10"
      >
        <Suspense fallback={<RouteFallback />}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
      <CommandPalette />
    </div>
  );
};

const NotFoundPage: React.FC = () => {
  useSeo({
    title: 'Page Not Found | Dipendra Tamang Portfolio',
    description: 'The requested page does not exist on Dipendra Tamang (Dipen) portfolio.',
    path: '/404',
  });
  return (
    <div className="page-enter max-w-md mx-auto py-24 text-center space-y-5">
      <div className="font-display text-8xl font-bold text-[#1f4eff]">404</div>
      <h1 className="font-display text-2xl font-bold text-[#111111]">Page not found</h1>
      <p className="text-[#5a5a55] text-sm">The page you requested does not exist.</p>
      <RouterLink to="/" className="btn-cobalt px-6 py-3 text-xs font-mono-meta uppercase">
        Back to Portfolio
      </RouterLink>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <Router>
      <Routes>
        <Route element={<AppLayout />}>
          <Route index element={<HomePage />} />
          <Route path="/utilities" element={<UtilitiesPage />} />
          <Route path="/utilities/:toolId" element={<UtilitiesPage />} />
          <Route path="/notes" element={<NotesPage />} />
          <Route path="/notes/:slug" element={<NoteDetailPage />} />
          <Route path="/cv" element={<CvPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </Router>
  );
};

export default App;
