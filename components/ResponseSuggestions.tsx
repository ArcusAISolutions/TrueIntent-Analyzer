import React, { useState } from 'react';
import { SuggestedResponse } from '../types';
import { motion, AnimatePresence } from 'framer-motion';

interface ResponseSuggestionsProps {
    responses: SuggestedResponse[];
}

const ResponseSuggestions: React.FC<ResponseSuggestionsProps> = ({ responses }) => {
    const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

    if (!responses || responses.length === 0) return null;

    const handleCopy = (text: string, index: number) => {
        navigator.clipboard.writeText(text);
        setCopiedIndex(index);
        setTimeout(() => setCopiedIndex(null), 2000);
    };

    return (
        <div className="mt-8 space-y-4">
            <h3 className="text-xl font-bold text-white flex items-center gap-2">
                <span className="text-2xl">🛡️</span> Tactical Response Engine
            </h3>
            <p className="text-slate-400 text-sm">Choose a strategy based on your goal.</p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {responses.map((response, index) => (
                    <motion.div
                        key={index}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="flex flex-col bg-slate-800/80 rounded-xl border border-slate-700 p-4 hover:border-indigo-500/50 transition-colors"
                    >
                        <div className="flex justify-between items-start mb-2">
                            <span className={`px-2 py-1 rounded text-xs font-bold uppercase tracking-wider
                    ${response.type === 'De-escalate' ? 'bg-blue-900/50 text-blue-300' :
                                    response.type === 'Set Boundaries' ? 'bg-red-900/50 text-red-300' :
                                        'bg-purple-900/50 text-purple-300'}`
                            }>
                                {response.type}
                            </span>
                        </div>

                        <p className="text-slate-100 flex-grow mb-4 italic">"{response.text}"</p>

                        <div className="mt-auto">
                            <p className="text-xs text-slate-500 mb-3">{response.reasoning}</p>
                            <button
                                onClick={() => handleCopy(response.text, index)}
                                className="w-full py-2 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-200 text-sm font-medium transition-all flex items-center justify-center gap-2"
                            >
                                {copiedIndex === index ? (
                                    <>✅ Copied</>
                                ) : (
                                    <>📋 Copy Draft</>
                                )}
                            </button>
                        </div>
                    </motion.div>
                ))}
            </div>
        </div>
    );
};

export default ResponseSuggestions;
