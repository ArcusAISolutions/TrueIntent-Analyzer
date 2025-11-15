
import React from 'react';

const Header: React.FC = () => {
  return (
    <header className="bg-slate-900/60 backdrop-blur-sm border-b border-slate-800 sticky top-0 z-10">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-600 rounded-full flex items-center justify-center shadow-lg shadow-indigo-600/30">
             <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6 text-white">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 18.375a6 6 0 0 0 6-6c0-3.314-2.686-6-6-6s-6 2.686-6 6c0 3.314 2.686 6 6 6Z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 4.5 3.75 3.75M19.5 19.5l-3.75-3.75" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M9.375 12a2.625 2.625 0 1 1 5.25 0 2.625 2.625 0 0 1-5.25 0Z" />
             </svg>
          </div>
          <h1 className="text-xl md:text-2xl font-bold text-slate-100 tracking-tight">
            Intention Insight <span className="text-indigo-400">AI</span>
          </h1>
        </div>
      </div>
    </header>
  );
};

export default Header;
