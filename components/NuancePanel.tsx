import React from 'react';
import { motion } from 'framer-motion';
import { NuanceMetric } from '../types';

interface NuancePanelProps {
    metrics: NuanceMetric[];
}

const NuancePanel: React.FC<NuancePanelProps> = ({ metrics }) => {
    if (!metrics || metrics.length === 0) return null;

    return (
        <div className="bg-slate-900/80 rounded-xl p-6 border border-amber-500/30 backdrop-blur-sm">
            <h3 className="text-lg font-bold text-amber-500 mb-4 flex items-center gap-2">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5h12M9 3v2m1.048 9.5A18.022 18.022 0 016.412 9m6.088 9h7M11 21l5-10 5 10M12.751 5C11.783 10.77 8.07 15.61 3 18.129" />
                </svg>
                SUBTEXT DECODER
            </h3>

            <div className="space-y-4">
                {metrics.map((item, idx) => (
                    <motion.div
                        key={idx}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: idx * 0.1 }}
                        className="bg-slate-800/50 rounded-lg p-4 border-l-4 border-amber-500/50"
                    >
                        <div className="flex justify-between items-start mb-2">
                            <span className="text-xs font-bold uppercase tracking-wider text-amber-400 bg-amber-900/20 px-2 py-1 rounded">
                                {item.type}
                            </span>
                            <span className="text-xs text-slate-500 font-mono">Severity: {item.severity}%</span>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-3">
                            <div>
                                <div className="text-xs text-slate-400 mb-1">THEY SAID:</div>
                                <div className="text-slate-200 font-serif italic text-lg border-l-2 border-slate-600 pl-3">
                                    "{item.text_segment}"
                                </div>
                            </div>

                            <div>
                                <div className="text-xs text-emerald-400 mb-1">THEY MEANT:</div>
                                <div className="text-emerald-100 font-bold border-l-2 border-emerald-500/50 pl-3">
                                    {item.implication}
                                </div>
                            </div>
                        </div>
                    </motion.div>
                ))}
            </div>
        </div>
    );
};

export default NuancePanel;
