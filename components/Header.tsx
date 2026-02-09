import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';

interface HeaderProps {
  currentView?: 'analysis' | 'business';
  onToggleView?: (view: 'analysis' | 'business') => void;
}

const Header: React.FC<HeaderProps> = ({ currentView, onToggleView }) => {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);

    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      clearInterval(timer);
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true,
    });
  };

  return (
    <header className="glass-panel border-b-0 rounded-b-2xl mx-4 mt-2 sticky top-2 z-50">
      <div className="container mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <motion.div
              initial={{ rotate: -180, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              transition={{ duration: 0.8, type: "spring" }}
              className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-7 h-7 text-white">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904 9 18.75l-.813-2.846a4.5 4.5 0 0 0-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 0 0 3.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 0 0 3.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 0 0-3.09 3.09ZM18.259 8.715 18 9.75l-.259-1.035a3.375 3.375 0 0 0-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 0 0 2.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 0 0 2.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 0 0-2.456 2.456ZM16.894 20.567 16.5 21.75l-.394-1.183a2.25 2.25 0 0 0-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 0 0 1.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 0 0 1.423 1.423l1.183.394-1.183.394a2.25 2.25 0 0 0-1.423 1.423Z" />
              </svg>
            </motion.div>
            <div>
              <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
                TrueIntent <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400">Analysis</span>
              </h1>
              <p className="text-xs text-slate-400 font-medium tracking-wider uppercase">Advanced Psychological Decoding</p>
            </div>

            {/* Navigation Tabs */}
            {onToggleView && (
              <div className="hidden md:flex ml-8 bg-slate-800/50 rounded-lg p-1 border border-white/5">
                <button
                  onClick={() => onToggleView('analysis')}
                  className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${currentView === 'analysis'
                      ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-500/25'
                      : 'text-slate-400 hover:text-white hover:bg-white/5'
                    }`}
                >
                  Analysis
                </button>
                <button
                  onClick={() => onToggleView('business')}
                  className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all flex items-center gap-2 ${currentView === 'business'
                      ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-500/25'
                      : 'text-slate-400 hover:text-white hover:bg-white/5'
                    }`}
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                  </svg>
                  Business
                </button>
              </div>
            )}
          </div>
        {/* Right side - Status, Clock, Threads */}
        <div className="hidden md:flex items-center gap-4">
          {/* Keyboard Shortcut Hint */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5 }}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800/50 border border-white/5"
          >
            <span className="text-xs text-slate-500">Quick Actions</span>
            <span className="kbd-badge">⌘K</span>
          </motion.div>

          {/* System Status */}
          <div className="flex items-center gap-2">
            <div
              className={`w-2 h-2 rounded-full ${
                isOnline ? 'bg-green-500 status-live' : 'bg-red-500'
              }`}
            />
            <span className="text-xs text-slate-400">
              {isOnline ? 'Connected' : 'Offline'}
            </span>
          </div>

          {/* Live Clock */}
          <div className="px-3 py-1.5 rounded-lg bg-slate-800/50 border border-white/5">
            <span className="font-mono text-sm text-slate-300">
              {formatTime(currentTime)}
            </span>
          </div>

          {/* Connect Threads button */}
          <button
            onClick={() => {
              window.open('https://www.trueintent.ai/auth/threads/start', '_blank');
              // For local-only tests you could temporarily use:
              // window.open('http://localhost:8787/auth/threads/start', '_blank');
            }}
            className="px-3 py-1.5 rounded-lg bg-indigo-500 text-xs font-medium text-white shadow hover:bg-indigo-600 transition"
          >
            Connect Threads
          </button>

          {/* Version Badge */}
          <span className="px-3 py-1 rounded-full bg-gradient-to-r from-indigo-500/20 to-purple-500/20 border border-indigo-500/30 text-xs text-indigo-300 font-semibold">
            v2.5 Pro
          </span>
        </div>

        </div>
      </div>
    </header>
  );
};

export default Header;

