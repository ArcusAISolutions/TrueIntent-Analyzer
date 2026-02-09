import React from 'react';
import { AnalysisResultData } from '../types';

interface OmegaIntelProps {
    siren: AnalysisResultData['siren_song'];
    redline: AnalysisResultData['redline'];
    subliminal: AnalysisResultData['subliminal_primes'];
}

const OmegaIntel: React.FC<OmegaIntelProps> = ({ siren, redline, subliminal }) => {
    if (!siren && !redline && !subliminal) return null;

    return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

            {/* Directive 6: Siren Song */}
            {siren && (
                <div className="bg-slate-900 border border-purple-500/30 rounded-xl p-5 relative overflow-hidden">
                    <div className="relative z-10">
                        <h3 className="text-xs font-bold text-purple-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                            🧜‍♀️ Siren Song (The Hook)
                        </h3>
                        <div className="mb-3">
                            <span className="text-xs text-slate-500 block mb-1">Role You Were Cast In:</span>
                            <span className="text-purple-200 font-bold text-lg">"{siren.idealization_role}"</span>
                        </div>
                        <div>
                            <span className="text-xs text-slate-500 block mb-1">Targeted Vulnerability:</span>
                            <span className="text-slate-300 text-sm italic">"{siren.vulnerability_targeted}"</span>
                        </div>
                    </div>
                </div>
            )}

            {/* Directive 9: Subliminal Primes */}
            {subliminal && (
                <div className="bg-slate-900 border border-cyan-500/30 rounded-xl p-5 relative overflow-hidden">
                    <h3 className="text-xs font-bold text-cyan-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                        👁️ Subliminal Primes
                    </h3>
                    <div className="mb-3">
                        <span className="text-xs text-slate-500 block mb-1">Conditioning Level:</span>
                        <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                            <div className="h-full bg-cyan-500" style={{ width: `${subliminal.conditioning_level}%` }} />
                        </div>
                    </div>
                    <div>
                        <span className="text-xs text-slate-500 block mb-1">Implied Command:</span>
                        <span className="text-cyan-100 font-mono text-sm border-l-2 border-cyan-500 pl-2 block">
                            "{subliminal.implied_command}"
                        </span>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-1">
                        {subliminal.anchors_detected.map((a, i) => (
                            <span key={i} className="text-[10px] bg-cyan-900/30 text-cyan-300 px-2 py-0.5 rounded border border-cyan-700/50">{a}</span>
                        ))}
                    </div>
                </div>
            )}

            {/* Directive 7: Project Redline */}
            {redline && (
                <div className="bg-slate-900 border border-red-500/30 rounded-xl p-5 relative overflow-hidden">
                    <h3 className="text-xs font-bold text-red-500 uppercase tracking-widest mb-3 flex items-center gap-2">
                        💓 Project Redline
                    </h3>
                    <div className="space-y-3">
                        {redline.triggers.slice(0, 2).map((trigger, idx) => (
                            <div key={idx} className="flex justify-between items-center bg-red-950/20 p-2 rounded border border-red-900/50">
                                <div>
                                    <div className="text-red-200 font-bold text-sm">"{trigger.phrase}"</div>
                                    <div className="text-[10px] text-red-400 opacity-80">{trigger.emotional_reaction}</div>
                                </div>
                                <div className="text-red-500 font-mono font-bold text-xs whitespace-nowrap">
                                    +{trigger.estimated_heart_rate_spike} BPM
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export default OmegaIntel;
