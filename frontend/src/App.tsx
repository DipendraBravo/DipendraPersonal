import React from 'react';
import { BrowserRouter as Router, Routes, Route, Outlet, Link as RouterLink } from 'react-router-dom';

import HomePage from './pages/Home';
import UtilitiesPage from './pages/UtilitiesPage';
import Navbar from './components/Navbar/Navbar';
import Footer from './components/Footer/Footer';
import { useSeo } from './hooks/useSeo';

const AppLayout: React.FC = () => {
  return (
    <div className="flex flex-col min-h-screen swiss-bg text-[#111111]">
      <Navbar />
      <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};

const NotFoundPage: React.FC = () => {
  useSeo({
    title: 'Page Not Found | Dipendra Tamang Portfolio',
    description: 'The requested page does not exist on Dipendra Tamang (Dipen) portfolio.',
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
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </Router>
  );
};

export default App;
