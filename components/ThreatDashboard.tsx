import React from 'react';
import { motion } from 'framer-motion';
import { AnalysisResultData } from '../types';

interface ThreatDashboardProps {
    data: AnalysisResultData;
}

const ThreatDashboard: React.FC<ThreatDashboardProps> = ({ data }) => {
    // Calculate overall threat score from various metrics
    const darkTriadScore = data.dark_triad
        ? (data.dark_triad.narcissism + data.dark_triad.machiavellianism + data.dark_triad.psychopathy) / 3
        : 0;

    const deceptionScore = data.veritas_lens?.deception_score ?? 0;
    const breakupRisk = data.breakup_probability?.score ?? 0;
    const cognitiveRisk = data.cognitive_governor?.risk_score ?? 0;

    // Calculate composite threat level (0-100)
    const threatScore = Math.round(
        (darkTriadScore * 0.3) +
        (deceptionScore * 0.3) +
        (breakupRisk * 0.2) +
        (cognitiveRisk * 0.2)
    );

    const getThreatLevel = (score: number) => {
        if (score < 25) return { label: 'LOW', class: 'threat-low', bg: 'bg-green-500/20', border: 'border-green-500/30' };
        if (score < 50) return { label: 'MODERATE', class: 'threat-medium', bg: 'bg-yellow-500/20', border: 'border-yellow-500/30' };
        if (score < 75) return { label: 'HIGH', class: 'threat-high', bg: 'bg-orange-500/20', border: 'border-orange-500/30' };
        return { label: 'CRITICAL', class: 'threat-critical', bg: 'bg-red-500/20', border: 'border-red-500/30' };
    };

    const threat = getThreatLevel(threatScore);

    const metrics = [
        { label: 'Dark Triad', value: Math.round(darkTriadScore), icon: '🎭' },
        { label: 'Deception', value: Math.round(deceptionScore), icon: '🔍' },
        { label: 'Relationship Risk', value: Math.round(breakupRisk), icon: '💔' },
        { label: 'Cognitive Load', value: Math.round(cognitiveRisk), icon: '🧠' },
    ];

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className={`rounded-2xl p-6 ${threat.bg} ${threat.border} border relative overflow-hidden`}
        >
            {/* Scanning Line Effect */}
            <div className="scanning-line" />

            {/* Header */}
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                    <div className={`w-3 h-3 rounded-full ${threat.class} status-live relative`}>
                        <span className="status-ring absolute inset-0 rounded-full" />
                    </div>
                    <h3 className="text-lg font-bold text-white uppercase tracking-wider">
                        Threat Assessment
                    </h3>
                </div>
                <div className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${threat.bg} ${threat.class} threat-indicator`}>
                    {threat.label}
                </div>
            </div>

            {/* Main Gauge */}
            <div className="mb-6">
                <div className="flex items-end justify-between mb-2">
                    <span className="text-5xl font-black text-white">{threatScore}</span>
                    <span className="text-slate-400 text-sm">/100</span>
                </div>
                <div className="h-3 bg-slate-800 rounded-full overflow-hidden">
                    <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${threatScore}%` }}
                        transition={{ duration: 1, ease: 'easeOut' }}
                        className={`h-full rounded-full meter-bar ${threatScore < 25 ? 'bg-gradient-to-r from-green-600 to-green-400' :
                                threatScore < 50 ? 'bg-gradient-to-r from-yellow-600 to-yellow-400' :
                                    threatScore < 75 ? 'bg-gradient-to-r from-orange-600 to-orange-400' :
                                        'bg-gradient-to-r from-red-600 to-red-400'
                            }`}
                    />
                </div>
            </div>

            {/* Metric Breakdown */}
            <div className="grid grid-cols-2 gap-3">
                {metrics.map((metric, i) => (
                    <motion.div
                        key={metric.label}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.1 * i }}
                        className="bg-slate-900/50 rounded-xl p-3 border border-white/5"
                    >
                        <div className="flex items-center gap-2 mb-2">
                            <span className="text-lg">{metric.icon}</span>
                            <span className="text-xs text-slate-400 uppercase tracking-wide">{metric.label}</span>
                        </div>
                        <div className="flex items-end gap-1">
                            <span className="text-2xl font-bold text-white">{metric.value}</span>
                            <span className="text-xs text-slate-500 pb-1">%</span>
                        </div>
                        <div className="h-1 bg-slate-800 rounded-full mt-2 overflow-hidden">
                            <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${metric.value}%` }}
                                transition={{ duration: 0.8, delay: 0.2 * i }}
                                className={`h-full rounded-full ${metric.value < 25 ? 'bg-green-500' :
                                        metric.value < 50 ? 'bg-yellow-500' :
                                            metric.value < 75 ? 'bg-orange-500' :
                                                'bg-red-500'
                                    }`}
                            />
                        </div>
                    </motion.div>
                ))}
            </div>

            {/* Quick Verdict */}
            {threatScore >= 50 && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.5 }}
                    className="mt-4 p-3 bg-red-900/30 border border-red-500/30 rounded-xl"
                >
                    <div className="flex items-start gap-2">
                        <span className="text-red-400">⚠️</span>
                        <p className="text-sm text-red-200">
                            {threatScore >= 75
                                ? 'Critical risk detected. Exercise extreme caution in this relationship.'
                                : 'Elevated risk indicators present. Monitor closely for manipulation patterns.'}
                        </p>
                    </div>
                </motion.div>
            )}
        </motion.div>
    );
};

export default ThreatDashboard;
