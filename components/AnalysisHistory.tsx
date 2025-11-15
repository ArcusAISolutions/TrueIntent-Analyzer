import React from 'react';
import { AnalysisSession } from '../types';

interface AnalysisHistoryProps {
  sessions: AnalysisSession[];
  selectedSessionId: string | null;
  onSelect: (sessionId: string) => void;
  onDelete: (sessionId: string) => void;
}

const AnalysisHistory: React.FC<AnalysisHistoryProps> = ({ sessions, selectedSessionId, onSelect, onDelete }) => {
  if (sessions.length === 0) {
    return null; // Don't render anything if there's no history
  }

  return (
    <div className="bg-slate-800/30 border border-slate-700 rounded-2xl p-6">
      <h2 className="text-xl font-bold text-slate-100 mb-4 border-b-2 border-slate-700 pb-2">Analysis History</h2>
      <div className="space-y-2 max-h-60 overflow-y-auto pr-2">
        {sessions.map(session => (
          <div
            key={session.id}
            className={`flex items-center justify-between p-3 rounded-lg cursor-pointer transition-colors duration-200 group ${
              selectedSessionId === session.id
                ? 'bg-indigo-600/30 border-indigo-500'
                : 'bg-slate-700/50 hover:bg-slate-700'
            }`}
            onClick={() => onSelect(session.id)}
          >
            <div>
              <p className="font-semibold text-sm text-slate-200">{session.relationshipType}</p>
              <p className="text-xs text-slate-400">
                {session.timestamp.toLocaleDateString()} {session.timestamp.toLocaleTimeString()}
              </p>
            </div>
            <button
              onClick={(e) => {
                e.stopPropagation(); // Prevent selection when deleting
                onDelete(session.id);
              }}
              className="text-slate-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
              aria-label="Delete analysis"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
              </svg>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AnalysisHistory;
