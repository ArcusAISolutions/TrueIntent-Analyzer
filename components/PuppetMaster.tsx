import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AnalysisResultData } from '../types';

interface PuppetMasterProps {
    data: NonNullable<AnalysisResultData['puppet_master']>;
}

const PuppetMaster: React.FC<PuppetMasterProps> = ({ data }) => {
    const [selectedStrategy, setSelectedStrategy] = useState<number | null>(null);

    return (
        <div className="bg-slate-900 border border-slate-700 rounded-2xl p-6 relative overflow-hidden">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-indigo-900/20 via-slate-900/50 to-slate-900 pointer-events-none" />

            <div className="relative z-10">
                <div className="flex items-center gap-3 mb-6">
                    <div className="text-3xl">🎭</div>
                    <div>
                        <h3 className="text-xl font-bold text-white tracking-tight">The Puppet Master</h3>
                        <p className="text-xs text-indigo-400 uppercase tracking-widest">Directive 2 • Conversational Engineering</p>
                    </div>
                </div>

                <div className="space-y-4">
                    <p className="text-slate-400 text-sm">Select your desired outcome to generate an engineered script:</p>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        {data.strategies.map((strategy, idx) => (
                            <button
                                key={idx}
                                onClick={() => setSelectedStrategy(idx)}
                                className={`p-4 rounded-xl border text-left transition-all duration-300 ${selectedStrategy === idx
                                        ? 'bg-indigo-600 border-indigo-400 shadow-lg shadow-indigo-900/50'
                                        : 'bg-slate-800 border-slate-700 hover:bg-slate-700 hover:border-slate-500'
                                    }`}
                            >
                                <h4 className={`font-bold text-sm mb-1 ${selectedStrategy === idx ? 'text-white' : 'text-slate-200'}`}>
                                    {strategy.outcome}
                                </h4>
                                <div className={`text-xs ${selectedStrategy === idx ? 'text-indigo-200' : 'text-slate-500'}`}>
                                    Click to reveal script
                                </div>
                            </button>
                        ))}
                    </div>

                    <AnimatePresence mode='wait'>
                        {selectedStrategy !== null && (
                            <motion.div
                                key={selectedStrategy}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -20 }}
                                className="mt-6 bg-black/40 rounded-xl p-6 border border-indigo-500/30"
                            >
                                <div className="flex flex-col gap-4">
                                    <div>
                                        <h5 className="text-xs font-bold text-indigo-400 uppercase tracking-wider mb-2">
                                            📜 The Script
                                        </h5>
                                        <div className="bg-slate-800/80 p-4 rounded-lg border-l-4 border-indigo-500 font-mono text-indigo-100 text-sm leading-relaxed">
                                            "{data.strategies[selectedStrategy].script}"
                                        </div>
                                    </div>

                                    <div>
                                        <h5 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                                            🧠 Psychological Mechanism
                                        </h5>
                                        <p className="text-slate-400 text-sm italic">
                                            {data.strategies[selectedStrategy].psychology}
                                        </p>
                                    </div>

                                    <button
                                        onClick={() => {
                                            navigator.clipboard.writeText(data.strategies[selectedStrategy].script);
                                        }}
                                        className="self-end text-xs font-bold text-indigo-400 hover:text-indigo-300 transition-colors flex items-center gap-1"
                                    >
                                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" /></svg>
                                        COPY SCRIPT
                                    </button>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>
        </div>
    );
};

export default PuppetMaster;
