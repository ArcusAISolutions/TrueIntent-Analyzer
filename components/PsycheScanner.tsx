import React from 'react';
import { PsycheMechanism } from '../types';
import { motion } from 'framer-motion';

interface PsycheScannerProps {
    mechanisms: PsycheMechanism[];
    shadowArchetype?: string;
    cultRisk?: number;
    realityIntegrity?: number;
}

const PsycheScanner: React.FC<PsycheScannerProps> = ({ mechanisms, shadowArchetype, cultRisk, realityIntegrity }) => {
    if (!mechanisms && !shadowArchetype) return null;

    return (
        <div className="bg-slate-900 rounded-xl p-6 border border-indigo-900 shadow-2xl overflow-hidden relative group">
            {/* Background Effect */}
            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] opacity-10 mix-blend-overlay pointer-events-none"></div>

            <div className="relative z-10">
                <h3 className="text-sm font-bold text-indigo-400 uppercase tracking-[0.2em] mb-6 flex items-center gap-3 border-b border-indigo-900/50 pb-2">
                    <span className="text-xl">👁️</span> The Psyche Scanner
                </h3>

                {/* High-Level Metrics */}
                {(shadowArchetype || cultRisk !== undefined || realityIntegrity !== undefined) && (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                        {shadowArchetype && (
                            <div className="bg-black/40 p-4 rounded-lg border border-indigo-500/30">
                                <div className="text-xs text-indigo-500 uppercase tracking-wider mb-1">Active Shadow Archetype</div>
                                <div className="text-lg font-bold text-indigo-200">{shadowArchetype}</div>
                            </div>
                        )}
                        {cultRisk !== undefined && (
                            <div className="bg-black/40 p-4 rounded-lg border border-red-900/30">
                                <div className="text-xs text-red-500 uppercase tracking-wider mb-1">Indoctrination Risk</div>
                                <div className={`text-2xl font-bold ${cultRisk > 70 ? 'text-red-400' : 'text-slate-400'}`}>
                                    {cultRisk}%
                                </div>
                            </div>
                        )}
                        {realityIntegrity !== undefined && (
                            <div className="bg-black/40 p-4 rounded-lg border border-green-900/30">
                                <div className="text-xs text-green-500 uppercase tracking-wider mb-1">Reality Integrity</div>
                                <div className={`text-2xl font-bold ${realityIntegrity < 50 ? 'text-red-400' : 'text-green-400'}`}>
                                    {realityIntegrity}%
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* The 50 Mechanisms List */}
                {mechanisms && mechanisms.length > 0 ? (
                    <div className="space-y-3">
                        <h4 className="text-xs font-bold text-slate-500 uppercase mb-2">Detailed Findings</h4>
                        <div className="grid grid-cols-1 gap-3">
                            {mechanisms.map((mech, idx) => (
                                <motion.div
                                    key={idx}
                                    initial={{ opacity: 0, scale: 0.95 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    transition={{ delay: idx * 0.1 }}
                                    className="bg-indigo-950/20 p-4 rounded-lg border-l-4 border-indigo-500 hover:bg-indigo-900/20 transition-all"
                                >
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <span className="text-indigo-300 font-bold text-sm tracking-wide">{mech.name}</span>
                                            <span className="ml-2 text-xs text-slate-500 px-2 py-0.5 border border-slate-700 rounded-full">{mech.category}</span>
                                        </div>
                                        <span className="text-xs font-mono text-indigo-400">{mech.probability}% Prob.</span>
                                    </div>
                                    <p className="text-sm text-slate-400 mt-2 leading-relaxed opacity-90">
                                        {mech.description}
                                    </p>
                                </motion.div>
                            ))}
                        </div>
                    </div>
                ) : (
                    <div className="text-center py-8 text-slate-600 italic text-sm">
                        No active bizarre mechanisms detected in this analysis chunk.
                    </div>
                )}
            </div>
        </div>
    );
};

export default PsycheScanner;
