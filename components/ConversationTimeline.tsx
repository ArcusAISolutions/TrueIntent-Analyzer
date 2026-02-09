import React from 'react';
import { motion } from 'framer-motion';
import { AnalysisResultData } from '../types';

interface ConversationTimelineProps {
    data: AnalysisResultData;
}

const ConversationTimeline: React.FC<ConversationTimelineProps> = ({ data }) => {
    // Extract key moments from the analysis
    const moments = [];

    // Add intentions as timeline events
    if (data.intentions) {
        data.intentions.forEach((intention, i) => {
            moments.push({
                id: `intention-${i}`,
                type: 'intention',
                label: intention.intention,
                description: intention.explanation,
                quote: intention.supporting_quote,
                confidence: intention.confidence,
                sentiment: intention.confidence > 70 ? 'high' : intention.confidence > 40 ? 'medium' : 'low',
            });
        });
    }

    // Add psychological markers
    if (data.psychological_profile) {
        data.psychological_profile
            .filter(p => p.present && p.score > 30)
            .slice(0, 4)
            .forEach((marker, i) => {
                moments.push({
                    id: `psych-${i}`,
                    type: 'warning',
                    label: marker.tag,
                    description: marker.example,
                    confidence: marker.score,
                    sentiment: marker.score > 70 ? 'critical' : marker.score > 50 ? 'high' : 'medium',
                });
            });
    }

    // Add deception markers if present
    if (data.veritas_lens?.markers) {
        data.veritas_lens.markers.slice(0, 2).forEach((marker, i) => {
            moments.push({
                id: `deception-${i}`,
                type: 'deception',
                label: 'Deception Marker',
                description: marker.analysis,
                quote: marker.text_segment,
                confidence: data.veritas_lens?.deception_score || 50,
                sentiment: 'warning',
            });
        });
    }

    const sortedMoments = moments.slice(0, 6);

    const getSentimentColor = (sentiment: string) => {
        switch (sentiment) {
            case 'critical': return 'bg-red-500';
            case 'high': return 'bg-orange-500';
            case 'medium': return 'bg-yellow-500';
            case 'low': return 'bg-green-500';
            case 'warning': return 'bg-purple-500';
            default: return 'bg-slate-500';
        }
    };

    const getTypeIcon = (type: string) => {
        switch (type) {
            case 'intention': return '🎯';
            case 'warning': return '⚠️';
            case 'deception': return '🔍';
            default: return '📍';
        }
    };

    if (sortedMoments.length === 0) return null;

    return (
        <div className="bg-slate-900/50 rounded-2xl p-6 border border-white/5">
            <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-indigo-500/20 rounded-lg">
                    <svg className="w-5 h-5 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                </div>
                <div>
                    <h3 className="text-lg font-bold text-white">Conversation Timeline</h3>
                    <p className="text-xs text-slate-400">Key moments and emotional markers</p>
                </div>
            </div>

            <div className="relative">
                {/* Timeline line */}
                <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-gradient-to-b from-indigo-500 via-purple-500 to-pink-500 rounded-full" />

                {/* Timeline events */}
                <div className="space-y-6">
                    {sortedMoments.map((moment, index) => (
                        <motion.div
                            key={moment.id}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: index * 0.1 }}
                            className="relative flex gap-4 group"
                        >
                            {/* Timeline dot */}
                            <div className="relative z-10 flex items-center justify-center">
                                <div className={`w-3 h-3 rounded-full ${getSentimentColor(moment.sentiment)} ring-4 ring-slate-900`} />
                                <div className={`absolute w-6 h-6 rounded-full ${getSentimentColor(moment.sentiment)} opacity-30 animate-ping`} />
                            </div>

                            {/* Content */}
                            <div className="flex-1 bg-slate-800/50 rounded-xl p-4 border border-white/5 group-hover:border-indigo-500/30 transition-colors">
                                <div className="flex items-start justify-between gap-2 mb-2">
                                    <div className="flex items-center gap-2">
                                        <span className="text-lg">{getTypeIcon(moment.type)}</span>
                                        <span className="font-semibold text-white text-sm">{moment.label}</span>
                                    </div>
                                    <span className={`text-xs px-2 py-0.5 rounded-full ${moment.confidence > 70 ? 'bg-red-500/20 text-red-300' :
                                            moment.confidence > 40 ? 'bg-yellow-500/20 text-yellow-300' :
                                                'bg-green-500/20 text-green-300'
                                        }`}>
                                        {moment.confidence}%
                                    </span>
                                </div>

                                {moment.description && (
                                    <p className="text-sm text-slate-300 mb-2">{moment.description}</p>
                                )}

                                {moment.quote && (
                                    <div className="text-xs text-slate-400 italic border-l-2 border-indigo-500/50 pl-3 py-1 bg-indigo-500/5 rounded-r">
                                        "{moment.quote}"
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default ConversationTimeline;
