import React from 'react';
import { InfluenceMetric } from '../types';
import { motion } from 'framer-motion';

interface InfluenceRadarProps {
    metrics: InfluenceMetric[];
}

const InfluenceRadar: React.FC<InfluenceRadarProps> = ({ metrics }) => {
    if (!metrics || metrics.length === 0) return null;

    return (
        <div className="bg-slate-900/50 rounded-xl p-5 border border-purple-500/30 shadow-lg shadow-purple-900/10">
            <h3 className="text-sm font-bold text-purple-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                🔮 Dark Arts / Influence Scanner
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {metrics.map((metric, idx) => (
                    <motion.div
                        key={idx}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: idx * 0.1 }}
                        className="bg-slate-800/50 p-4 rounded-lg border border-slate-700 hover:border-purple-500/50 transition-colors"
                    >
                        <div className="flex justify-between items-start mb-2">
                            <span className="font-bold text-indigo-300 text-sm">{metric.technique}</span>
                            <span className={`text-xs font-mono px-2 py-0.5 rounded-full ${metric.confidence > 80 ? 'bg-purple-900/50 text-purple-300 border border-purple-700' :
                                    'bg-slate-700 text-slate-400'
                                }`}>
                                {metric.confidence}%
                            </span>
                        </div>

                        <div className="text-xs text-slate-500 uppercase tracking-wider mb-1 opacity-75">
                            {metric.category}
                        </div>

                        <p className="text-sm text-slate-300 italic border-l-2 border-slate-600 pl-3 py-1">
                            "{metric.example}"
                        </p>
                    </motion.div>
                ))}
            </div>
        </div>
    );
};

export default InfluenceRadar;
