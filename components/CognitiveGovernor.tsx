import React from 'react';
import { AnalysisResultData } from '../types';

interface CognitiveGovernorProps {
    data: NonNullable<AnalysisResultData['cognitive_governor']>;
}

const CognitiveGovernor: React.FC<CognitiveGovernorProps> = ({ data }) => {
    return (
        <div className={`rounded-xl p-5 border ${data.risk_score > 50 ? 'bg-red-950/30 border-red-500/50' : 'bg-green-950/30 border-green-500/50'}`}>
            <div className="flex items-center gap-3 mb-3">
                <span className="text-2xl">🛡️</span>
                <div>
                    <h3 className={`text-lg font-bold ${data.risk_score > 50 ? 'text-red-400' : 'text-green-400'}`}>
                        Cognitive Governor
                    </h3>
                    <p className="text-xs text-slate-500 uppercase tracking-wider">Directive 4 • Input Firewall</p>
                </div>
                <div className={`ml-auto font-mono text-xl font-bold ${data.risk_score > 50 ? 'text-red-500' : 'text-green-500'}`}>
                    {data.risk_score}% RISK
                </div>
            </div>

            <p className="text-slate-300 text-sm mb-4 leading-relaxed">
                {data.warning}
            </p>

            {data.risk_score > 30 && (
                <div className="bg-slate-900/50 p-3 rounded border border-indigo-500/30">
                    <p className="text-xs text-indigo-400 uppercase font-bold mb-1">Recommended Correction:</p>
                    <p className="text-indigo-100 italic text-sm">"{data.improvement}"</p>
                </div>
            )}
        </div>
    );
};

export default CognitiveGovernor;
