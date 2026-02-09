import React from 'react';
import { motion } from 'framer-motion';
import { AnalysisResultData } from '../types';

interface TheMirrorProps {
    data: NonNullable<AnalysisResultData['user_profile']>;
}

const TheMirror: React.FC<TheMirrorProps> = ({ data }) => {
    return (
        <div className="bg-slate-900/80 border border-slate-700 rounded-2xl p-6 md:p-8 relative overflow-hidden group">
            {/* Background Ambience */}
            <div className="absolute inset-0 bg-gradient-to-br from-indigo-900/10 via-purple-900/10 to-transparent opacity-50" />

            <div className="relative z-10">
                <div className="flex items-center gap-3 mb-6">
                    <div className="text-3xl">🪞</div>
                    <div>
                        <h3 className="text-xl font-bold text-white tracking-tight">The Mirror</h3>
                        <p className="text-xs text-indigo-300 uppercase tracking-widest">Project Know Thyself • Self-Diagnostic</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {/* Column 1: Vulnerability Vectors */}
                    <div>
                        <h4 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4 border-b border-slate-800 pb-2">
                            ⚠️ Vulnerability Vectors
                        </h4>
                        <div className="space-y-4">
                            {data.vulnerabilities.map((vuln, idx) => (
                                <div key={idx} className="bg-slate-800/50 rounded-lg p-3 border border-slate-700/50">
                                    <div className="flex justify-between items-center mb-1">
                                        <span className="text-indigo-200 font-bold text-sm">{vuln.name}</span>
                                        <span className="text-xs font-mono text-red-400">{vuln.score}% Susceptibility</span>
                                    </div>
                                    <div className="h-1.5 bg-slate-700 rounded-full overflow-hidden mb-2">
                                        <motion.div
                                            initial={{ width: 0 }}
                                            animate={{ width: `${vuln.score}%` }}
                                            className="h-full bg-gradient-to-r from-indigo-500 to-purple-500"
                                        />
                                    </div>
                                    <p className="text-xs text-slate-500 leading-relaxed">{vuln.description}</p>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Column 2: Resilience & Blind Spot */}
                    <div className="flex flex-col gap-6">
                        <div>
                            <h4 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4 border-b border-slate-800 pb-2">
                                🛡️ Resilience Score (Frame)
                            </h4>
                            <div className="flex items-center gap-4">
                                <div className="relative size-20 flex-shrink-0">
                                    <svg className="size-full -rotate-90" viewBox="0 0 36 36">
                                        <path className="text-slate-800" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="4" />
                                        <path
                                            className={`${data.resilience_score > 70 ? 'text-green-500' : 'text-amber-500'}`}
                                            strokeDasharray={`${data.resilience_score}, 100`}
                                            d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                                            fill="none"
                                            stroke="currentColor"
                                            strokeWidth="4"
                                        />
                                    </svg>
                                    <div className="absolute inset-0 flex items-center justify-center font-bold text-white text-lg">
                                        {data.resilience_score}
                                    </div>
                                </div>
                                <p className="text-sm text-slate-400">
                                    {data.resilience_score > 70
                                        ? "Strong Frame. You are maintaining your boundaries well."
                                        : "Weak Frame. You are reacting to them instead of acting for yourself."}
                                </p>
                            </div>
                        </div>

                        <div className="flex-1 bg-indigo-950/30 border border-indigo-500/20 rounded-xl p-4 flex flex-col justify-center">
                            <h4 className="text-xs font-bold text-indigo-400 uppercase tracking-wider mb-2">
                                👁️ The Blind Spot
                            </h4>
                            <p className="text-indigo-100 font-medium italic text-lg leading-snug">
                                "{data.blind_spot}"
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TheMirror;
