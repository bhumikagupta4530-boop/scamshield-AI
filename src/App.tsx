import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext.tsx';
import { LandingPage } from './components/LandingPage.tsx';
import { AuthPage } from './components/AuthPage.tsx';
import { Dashboard } from './components/Dashboard.tsx';
import { ToastContainer } from './components/ToastContainer.tsx';
import { motion, AnimatePresence } from 'motion/react';

// Internal router component that has access to AuthContext
const AppContent: React.FC = () => {
  const { user, loading, theme } = useAuth();
  const [currentView, setCurrentView] = useState<string>('landing');

  // Handle Hash routing
  useEffect(() => {
    const syncViewWithHash = () => {
      const hash = window.location.hash.replace('#', '');
      const token = localStorage.getItem('scamshield_token');

      if (hash === 'dashboard') {
        if (!token) {
          setCurrentView('login');
          window.location.hash = '#login';
        } else {
          setCurrentView('dashboard');
        }
      } else if (hash === 'login') {
        if (token) {
          setCurrentView('dashboard');
          window.location.hash = '#dashboard';
        } else {
          setCurrentView('login');
        }
      } else if (hash === 'signup') {
        if (token) {
          setCurrentView('dashboard');
          window.location.hash = '#dashboard';
        } else {
          setCurrentView('signup');
        }
      } else {
        // Default to landing
        setCurrentView('landing');
        if (!window.location.hash || window.location.hash === '#') {
          window.location.hash = '#landing';
        }
      }
    };

    window.addEventListener('hashchange', syncViewWithHash);
    syncViewWithHash(); // Trigger on mount

    return () => window.removeEventListener('hashchange', syncViewWithHash);
  }, [user]);

  const navigateTo = (view: string) => {
    window.location.hash = `#${view}`;
  };

  if (loading) {
    return (
      <div className={`min-h-screen ${theme === 'dark' ? 'bg-slate-950 text-slate-400' : 'bg-slate-50 text-slate-600'} flex flex-col items-center justify-center font-sans transition-colors duration-200`}>
        <div className="relative mb-6">
          <div className="w-12 h-12 rounded-full border-4 border-indigo-600/25 border-t-indigo-500 animate-spin" />
        </div>
        <span className="text-xs font-semibold tracking-wider uppercase">Loading ScamShield AI...</span>
      </div>
    );
  }

  return (
    <>
      <div className={`min-h-screen ${theme === 'dark' ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'} font-sans transition-colors duration-200 relative overflow-hidden`}>
        {/* Ambient background glows */}
        <div className="absolute top-[-10%] left-[-15%] w-[60%] h-[60%] rounded-full bg-indigo-500/10 dark:bg-indigo-500/5 blur-[130px] pointer-events-none animate-pulse duration-[8000ms]" />
        <div className="absolute bottom-[-10%] right-[-15%] w-[60%] h-[60%] rounded-full bg-cyan-500/10 dark:bg-cyan-500/5 blur-[130px] pointer-events-none animate-pulse duration-[12000ms]" />
        
        {/* Animated Cyber Grid background overlay */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(99,102,241,0.03)_1px,transparent_1px),linear-gradient(to_bottom,rgba(99,102,241,0.03)_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none" />

        <AnimatePresence mode="wait">
          <motion.div
            key={currentView}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="w-full min-h-screen relative z-10"
          >
            {currentView === 'landing' && <LandingPage onNavigate={navigateTo} />}
            {currentView === 'login' && <AuthPage initialMode="login" onNavigate={navigateTo} />}
            {currentView === 'signup' && <AuthPage initialMode="signup" onNavigate={navigateTo} />}
            {currentView === 'dashboard' && <Dashboard onNavigate={navigateTo} />}
          </motion.div>
        </AnimatePresence>
      </div>
      <ToastContainer />
    </>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
