import React from 'react';
import { motion } from 'framer-motion';
import { AnalysisResultData } from '../types';

interface VeritasLensProps {
    data: NonNullable<AnalysisResultData['veritas_lens']>;
}

const VeritasLens: React.FC<VeritasLensProps> = ({ data }) => {
    return (
        <div className="bg-slate-900 border border-slate-700 rounded-2xl p-6 relative overflow-hidden group">
            {/* Background Grid Pattern */}
            <div className="absolute inset-0 opacity-10"
                style={{ backgroundImage: 'radial-gradient(#6366f1 1px, transparent 1px)', backgroundSize: '20px 20px' }}
            />

            <div className="relative z-10">
                <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                        <div className="text-3xl">🤥</div>
                        <div>
                            <h3 className="text-xl font-bold text-white tracking-tight">Veritas Lens</h3>
                            <p className="text-xs text-indigo-400 uppercase tracking-widest">Directive 3 • Linguistic Forensic Audit</p>
                        </div>
                    </div>
                    <div className={`px-4 py-2 rounded-lg border font-mono font-bold text-xl ${data.deception_score > 70 ? 'bg-red-900/50 text-red-400 border-red-500' :
                            data.deception_score > 40 ? 'bg-yellow-900/50 text-yellow-400 border-yellow-500' : 'bg-green-900/50 text-green-400 border-green-500'
                        }`}>
                        {data.deception_score}% <span className="text-xs font-normal opacity-70">DECEPTION PROBABILITY</span>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="bg-slate-950/50 p-4 rounded-xl border border-slate-800">
                        <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">Key Hesitancy Markers</h4>
                        <div className="space-y-2">
                            {data.markers.map((marker, idx) => (
                                <div key={idx} className="flex items-start gap-3">
                                    <span className="text-red-500 mt-1">🚩</span>
                                    <div>
                                        <p className="text-slate-300 text-sm font-medium">"{marker.text_segment}"</p>
                                        <p className="text-slate-500 text-xs">{marker.analysis}</p>
                                    </div>
                                </div>
                            ))}
                            {data.markers.length === 0 && <p className="text-slate-500 italic text-sm">No specific deception markers found.</p>}
                        </div>
                    </div>

                    <div className="flex flex-col gap-4">
                        <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700">
                            <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Forensic Conclusion</h4>
                            <p className="text-slate-200 text-sm leading-relaxed">{data.conclusion}</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default VeritasLens;
