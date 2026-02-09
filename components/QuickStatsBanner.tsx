import React from 'react';
import { motion } from 'framer-motion';
import { AnalysisSession } from '../types';

interface QuickStatsBannerProps {
    sessions: AnalysisSession[];
}

const QuickStatsBanner: React.FC<QuickStatsBannerProps> = ({ sessions }) => {
    // Calculate stats
    const totalAnalyses = sessions.filter(s => !s.id.startsWith('GHOST')).length;

    const avgSentiment = sessions.length > 0
        ? sessions.reduce((acc, s) => acc + (s.analysisResult.sentiment_score || 0), 0) / sessions.length
        : 0;

    const riskySessions = sessions.filter(s => {
        const dt = s.analysisResult.dark_triad;
        if (!dt) return false;
        return (dt.narcissism + dt.machiavellianism + dt.psychopathy) / 3 > 50;
    }).length;

    const mostCommonRelationship = sessions.length > 0
        ? Object.entries(
            sessions.reduce((acc, s) => {
                acc[s.relationshipType] = (acc[s.relationshipType] || 0) + 1;
                return acc;
            }, {} as Record<string, number>)
        ).sort((a, b) => b[1] - a[1])[0]?.[0] || 'N/A'
        : 'N/A';

    const stats = [
        {
            label: 'Total Analyses',
            value: totalAnalyses,
            icon: '📊',
            color: 'text-indigo-400',
        },
        {
            label: 'Avg. Sentiment',
            value: avgSentiment > 0 ? '+' + avgSentiment.toFixed(0) : avgSentiment.toFixed(0),
            icon: avgSentiment >= 0 ? '📈' : '📉',
            color: avgSentiment >= 0 ? 'text-green-400' : 'text-red-400',
        },
        {
            label: 'High Risk',
            value: riskySessions,
            icon: '⚠️',
            color: riskySessions > 0 ? 'text-red-400' : 'text-slate-400',
        },
        {
            label: 'Top Category',
            value: mostCommonRelationship.split(' /')[0].split(' ')[0], // Shorten
            icon: '🏷️',
            color: 'text-purple-400',
        },
    ];

    if (totalAnalyses === 0) return null;

    return (
        <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-panel rounded-xl px-4 py-2 mb-6 flex items-center justify-between gap-4 overflow-x-auto"
        >
            <div className="flex items-center gap-2 text-sm text-slate-400">
                <span className="w-2 h-2 bg-green-500 rounded-full status-live" />
                <span className="font-medium whitespace-nowrap">Session Stats</span>
            </div>

            <div className="flex items-center gap-6">
                {stats.map((stat, i) => (
                    <motion.div
                        key={stat.label}
                        initial={{ opacity: 0, x: 10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.05 * i }}
                        className="flex items-center gap-2 whitespace-nowrap"
                    >
                        <span className="text-sm">{stat.icon}</span>
                        <div className="flex items-baseline gap-1">
                            <span className={`font-bold ${stat.color}`}>{stat.value}</span>
                            <span className="text-xs text-slate-500 hidden sm:inline">{stat.label}</span>
                        </div>
                    </motion.div>
                ))}
            </div>
        </motion.div>
    );
};

export default QuickStatsBanner;
