import React from 'react';
import { AnalysisResultData } from '../types';

interface HiveMindProps {
    data: NonNullable<AnalysisResultData['hive_mind']>;
}

const HiveMind: React.FC<HiveMindProps> = ({ data }) => {
    return (
        <div className="bg-slate-900 border border-slate-700 rounded-2xl p-6 relative overflow-hidden">
            {/* Hexagon Pattern Background */}
            <div className="absolute inset-0 opacity-10"
                style={{ backgroundImage: 'radial-gradient(#eab308 1px, transparent 1px)', backgroundSize: '24px 24px' }}
            />

            <div className="relative z-10">
                <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                        <span className="text-3xl">🐝</span>
                        <div>
                            <h3 className="text-xl font-bold text-white tracking-tight">Hive Mind</h3>
                            <p className="text-xs text-yellow-500 uppercase tracking-widest">Directive 5 • Archetype Match</p>
                        </div>
                    </div>
                    <div className="bg-yellow-900/40 text-yellow-500 border border-yellow-600/50 px-3 py-1 rounded-full text-xs font-bold">
                        {data.match_percentage}% MATCH
                    </div>
                </div>

                <div className="bg-slate-950/50 p-5 rounded-xl border border-slate-800 mb-4">
                    <h4 className="text-2xl font-black text-yellow-500 mb-2 uppercase tracking-tight">{data.archetype}</h4>
                    <p className="text-slate-300 text-sm leading-relaxed">{data.description}</p>
                </div>

                <div>
                    <h5 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Known Similar Profiles</h5>
                    <div className="flex flex-wrap gap-2">
                        {data.famous_examples.map((ex, idx) => (
                            <span key={idx} className="bg-slate-800 text-slate-400 px-3 py-1 rounded-full text-xs border border-slate-700">
                                {ex}
                            </span>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default HiveMind;
