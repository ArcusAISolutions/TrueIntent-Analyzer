import React from 'react';
import { motion } from 'framer-motion';
import { AnalysisResultData } from '../types';

interface RelationshipHealthScoreProps {
    data: AnalysisResultData;
}

const RelationshipHealthScore: React.FC<RelationshipHealthScoreProps> = ({ data }) => {
    // Calculate health score from various factors
    const sentimentScore = ((data.sentiment_score + 100) / 200) * 100; // Normalize -100 to 100 → 0 to 100

    const darkTriadPenalty = data.dark_triad
        ? ((data.dark_triad.narcissism + data.dark_triad.machiavellianism + data.dark_triad.psychopathy) / 3) * 0.5
        : 0;

    const deceptionPenalty = data.veritas_lens?.deception_score
        ? data.veritas_lens.deception_score * 0.3
        : 0;

    const breakupRisk = data.breakup_probability?.score
        ? data.breakup_probability.score * 0.2
        : 0;

    const psychMarkerCount = data.psychological_profile?.filter(p => p.present && p.score > 50).length || 0;
    const psychPenalty = Math.min(psychMarkerCount * 5, 30);

    const rawScore = Math.max(0, Math.min(100,
        sentimentScore - darkTriadPenalty - deceptionPenalty - breakupRisk - psychPenalty + 20
    ));

    const healthScore = Math.round(rawScore);

    const getScoreConfig = (score: number) => {
        if (score >= 80) return { label: 'EXCELLENT', color: '#22c55e', gradient: 'from-green-500 to-emerald-400', emoji: '💚' };
        if (score >= 60) return { label: 'HEALTHY', color: '#84cc16', gradient: 'from-lime-500 to-green-400', emoji: '💛' };
        if (score >= 40) return { label: 'CAUTION', color: '#f59e0b', gradient: 'from-yellow-500 to-orange-400', emoji: '🧡' };
        if (score >= 20) return { label: 'AT RISK', color: '#ef4444', gradient: 'from-orange-500 to-red-400', emoji: '❤️‍🩹' };
        return { label: 'CRITICAL', color: '#dc2626', gradient: 'from-red-600 to-red-400', emoji: '💔' };
    };

    const config = getScoreConfig(healthScore);

    // SVG circle parameters
    const size = 180;
    const strokeWidth = 12;
    const radius = (size - strokeWidth) / 2;
    const circumference = 2 * Math.PI * radius;
    const progress = (healthScore / 100) * circumference;

    const factors = [
        { label: 'Sentiment', value: Math.round(sentimentScore), positive: sentimentScore > 50 },
        { label: 'Honesty', value: Math.round(100 - (data.veritas_lens?.deception_score || 0)), positive: true },
        { label: 'Stability', value: Math.round(100 - (data.breakup_probability?.score || 0)), positive: true },
        { label: 'Safety', value: Math.round(100 - darkTriadPenalty * 2), positive: true },
    ];

    return (
        <div className="bg-slate-900/50 rounded-2xl p-6 border border-white/5">
            <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-pink-500/20 rounded-lg">
                    <svg className="w-5 h-5 text-pink-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                    </svg>
                </div>
                <div>
                    <h3 className="text-lg font-bold text-white">Relationship Health</h3>
                    <p className="text-xs text-slate-400">Overall wellbeing assessment</p>
                </div>
            </div>

            <div className="flex flex-col items-center">
                {/* Circular Gauge */}
                <div className="relative mb-6">
                    <svg width={size} height={size} className="transform -rotate-90">
                        {/* Background circle */}
                        <circle
                            cx={size / 2}
                            cy={size / 2}
                            r={radius}
                            fill="none"
                            stroke="rgba(255,255,255,0.1)"
                            strokeWidth={strokeWidth}
                        />
                        {/* Progress circle */}
                        <motion.circle
                            cx={size / 2}
                            cy={size / 2}
                            r={radius}
                            fill="none"
                            stroke={config.color}
                            strokeWidth={strokeWidth}
                            strokeLinecap="round"
                            strokeDasharray={circumference}
                            initial={{ strokeDashoffset: circumference }}
                            animate={{ strokeDashoffset: circumference - progress }}
                            transition={{ duration: 1.5, ease: 'easeOut' }}
                            style={{
                                filter: `drop-shadow(0 0 10px ${config.color}50)`,
                            }}
                        />
                    </svg>

                    {/* Center content */}
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <motion.span
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ delay: 0.5, type: 'spring' }}
                            className="text-4xl mb-1"
                        >
                            {config.emoji}
                        </motion.span>
                        <motion.span
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: 0.7 }}
                            className="text-4xl font-black text-white"
                        >
                            {healthScore}
                        </motion.span>
                        <span className="text-xs text-slate-400 uppercase tracking-wider">{config.label}</span>
                    </div>
                </div>

                {/* Factor breakdown */}
                <div className="w-full grid grid-cols-2 gap-3">
                    {factors.map((factor, i) => (
                        <motion.div
                            key={factor.label}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.8 + i * 0.1 }}
                            className="bg-slate-800/50 rounded-lg p-3 border border-white/5"
                        >
                            <div className="flex items-center justify-between mb-1">
                                <span className="text-xs text-slate-400">{factor.label}</span>
                                <span className={`text-sm font-bold ${factor.value > 50 ? 'text-green-400' : 'text-red-400'}`}>
                                    {factor.value}%
                                </span>
                            </div>
                            <div className="h-1.5 bg-slate-700 rounded-full overflow-hidden">
                                <motion.div
                                    initial={{ width: 0 }}
                                    animate={{ width: `${factor.value}%` }}
                                    transition={{ duration: 0.8, delay: 1 + i * 0.1 }}
                                    className={`h-full rounded-full ${factor.value > 50 ? 'bg-green-500' : 'bg-red-500'}`}
                                />
                            </div>
                        </motion.div>
                    ))}
                </div>

                {/* Credit Score Style Label */}
                {data.relationship_credit_score && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 1.5 }}
                        className="mt-4 text-center"
                    >
                        <div className="text-sm text-slate-400 mb-1">Relationship Credit Score</div>
                        <div className="text-2xl font-bold text-white">
                            {data.relationship_credit_score}
                            <span className="text-sm text-slate-500 ml-1">/ 850</span>
                        </div>
                    </motion.div>
                )}
            </div>
        </div>
    );
};

export default RelationshipHealthScore;
