import React from 'react';
import { motion } from 'framer-motion';
import { AnalysisResultData, PsychologicalMetric } from '../types';

interface PatternDetectorProps {
    data: AnalysisResultData;
}

const PATTERN_DEFINITIONS = [
    {
        id: 'gaslighting',
        name: 'Gaslighting Pattern',
        icon: '🌀',
        markers: ['Gaslighting', 'Cognitive Dissonance', 'Manipulation'],
        description: 'Attempts to make you question your own reality',
        severity: 'critical',
    },
    {
        id: 'love-cycle',
        name: 'Abuse Cycle',
        icon: '🔄',
        markers: ['Love Bombing', 'Devaluation', 'Discard', 'Hoovering'],
        description: 'Classic narcissistic relationship cycle detected',
        severity: 'high',
    },
    {
        id: 'control',
        name: 'Control Pattern',
        icon: '🔒',
        markers: ['Coercive Control', 'Isolation', 'Financial Control'],
        description: 'Signs of controlling or coercive behavior',
        severity: 'high',
    },
    {
        id: 'stonewalling',
        name: 'Stonewalling Pattern',
        icon: '🧱',
        markers: ['Stonewalling', 'Silent Treatment', 'Defensiveness'],
        description: 'Emotional withdrawal and refusal to engage',
        severity: 'medium',
    },
    {
        id: 'triangulation',
        name: 'Triangulation Pattern',
        icon: '🎭',
        markers: ['Triangulation', 'Smear Campaign', 'Projection'],
        description: 'Using third parties to create jealousy or conflict',
        severity: 'medium',
    },
];

const PatternDetector: React.FC<PatternDetectorProps> = ({ data }) => {
    if (!data.psychological_profile) return null;

    const presentMarkers = data.psychological_profile
        .filter(m => m.present && m.score > 30)
        .map(m => m.tag);

    const detectedPatterns = PATTERN_DEFINITIONS.filter(pattern =>
        pattern.markers.some(marker => presentMarkers.includes(marker as any))
    ).map(pattern => {
        const matchedMarkers = pattern.markers.filter(m => presentMarkers.includes(m as any));
        const matchStrength = (matchedMarkers.length / pattern.markers.length) * 100;
        return { ...pattern, matchedMarkers, matchStrength };
    });

    if (detectedPatterns.length === 0) return null;

    const getSeverityColor = (severity: string) => {
        switch (severity) {
            case 'critical': return 'border-red-500/50 bg-red-500/10';
            case 'high': return 'border-orange-500/50 bg-orange-500/10';
            case 'medium': return 'border-yellow-500/50 bg-yellow-500/10';
            default: return 'border-slate-500/50 bg-slate-500/10';
        }
    };

    return (
        <div className="bg-slate-900/50 rounded-2xl p-6 border border-white/5">
            <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-purple-500/20 rounded-lg">
                    <svg className="w-5 h-5 text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                    </svg>
                </div>
                <div>
                    <h3 className="text-lg font-bold text-white">Pattern Detection</h3>
                    <p className="text-xs text-slate-400">Behavioral pattern analysis</p>
                </div>
                <div className="ml-auto px-2 py-1 bg-purple-500/20 rounded-full text-xs text-purple-300 font-semibold">
                    {detectedPatterns.length} Pattern{detectedPatterns.length !== 1 ? 's' : ''} Found
                </div>
            </div>

            <div className="space-y-4">
                {detectedPatterns.map((pattern, i) => (
                    <motion.div
                        key={pattern.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.1 }}
                        className={`rounded-xl p-4 border ${getSeverityColor(pattern.severity)}`}
                    >
                        <div className="flex items-start justify-between mb-3">
                            <div className="flex items-center gap-3">
                                <span className="text-2xl">{pattern.icon}</span>
                                <div>
                                    <h4 className="font-bold text-white">{pattern.name}</h4>
                                    <p className="text-xs text-slate-400">{pattern.description}</p>
                                </div>
                            </div>
                            <div className="text-right">
                                <div className="text-lg font-bold text-white">{Math.round(pattern.matchStrength)}%</div>
                                <div className="text-xs text-slate-500">Match</div>
                            </div>
                        </div>

                        {/* Matched markers */}
                        <div className="flex flex-wrap gap-2">
                            {pattern.matchedMarkers.map((marker) => (
                                <span
                                    key={marker}
                                    className="px-2 py-1 bg-white/10 rounded-full text-xs text-slate-300 border border-white/10"
                                >
                                    {marker}
                                </span>
                            ))}
                        </div>

                        {/* Progress bar showing match strength */}
                        <div className="mt-3 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                            <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${pattern.matchStrength}%` }}
                                transition={{ duration: 0.8, delay: i * 0.1 + 0.3 }}
                                className={`h-full rounded-full ${pattern.severity === 'critical' ? 'bg-red-500' :
                                        pattern.severity === 'high' ? 'bg-orange-500' :
                                            'bg-yellow-500'
                                    }`}
                            />
                        </div>
                    </motion.div>
                ))}
            </div>

            {detectedPatterns.some(p => p.severity === 'critical' || p.severity === 'high') && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.5 }}
                    className="mt-4 p-3 bg-red-900/30 border border-red-500/30 rounded-xl flex items-start gap-2"
                >
                    <span className="text-red-400">🚨</span>
                    <div>
                        <p className="text-sm text-red-200 font-medium">Action Required</p>
                        <p className="text-xs text-red-300/80">
                            Multiple serious patterns detected. Consider consulting a professional or reaching out to trusted support.
                        </p>
                    </div>
                </motion.div>
            )}
        </div>
    );
};

export default PatternDetector;
