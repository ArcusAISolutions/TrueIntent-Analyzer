import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const greyRockScripts = [
    "I see. (Neutral acknowledgment)",
    "You are entitled to your opinion.",
    "I am not discussing this right now.",
    "Okay.",
    "I will think about that.",
    "I have no emotional reaction to this."
];

const groundingTechniques = [
    "👀 Name 5 things you can see.",
    "✋ Name 4 things you can physically feel.",
    "👂 Name 3 things you can hear.",
    "👃 Name 2 things you can smell.",
    "👅 Name 1 thing you can taste."
];

const PanicButton: React.FC = () => {
    const [isActive, setIsActive] = useState(false);

    return (
        <>
            <div className="fixed bottom-6 right-6 z-50">
                <button
                    onClick={() => setIsActive(true)}
                    className="bg-red-600 hover:bg-red-700 text-white font-bold py-4 px-4 rounded-full shadow-lg border-4 border-red-800 animate-pulse transition-all hover:scale-110 flex items-center justify-center gap-2"
                    title="Panic Protocol: Activate Grey Rock Shield"
                >
                    <span className="text-2xl">🛡️</span>
                </button>
            </div>

            <AnimatePresence>
                {isActive && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        className="fixed inset-0 z-[100] bg-slate-950/95 backdrop-blur-xl flex flex-col items-center justify-center p-6 text-center"
                    >
                        <h1 className="text-4xl md:text-5xl font-black text-white mb-2 tracking-tighter uppercase text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-emerald-400">
                            Protocol Active
                        </h1>
                        <p className="text-xl text-slate-400 mb-8 font-light">Disengage. De-escalate. Detach.</p>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl w-full">
                            {/* Grey Rock Scripts */}
                            <div className="bg-slate-900/80 border border-slate-700/50 rounded-2xl p-6 shadow-2xl">
                                <h2 className="text-2xl font-bold text-slate-200 mb-4 flex items-center justify-center gap-2">
                                    🗿 Grey Rock Scripts
                                </h2>
                                <ul className="space-y-3 text-left">
                                    {greyRockScripts.map((script, i) => (
                                        <li key={i} className="bg-slate-800 p-3 rounded-lg text-slate-300 font-mono text-lg border-l-4 border-slate-600 hover:bg-slate-700 transition-colors cursor-pointer" onClick={() => navigator.clipboard.writeText(script)}>
                                            {script}
                                        </li>
                                    ))}
                                </ul>
                                <p className="text-xs text-slate-500 mt-4 text-center">Click to Copy • Do not JADE (Justify, Argue, Defend, Explain)</p>
                            </div>

                            {/* Grounding Box */}
                            <div className="bg-slate-900/80 border border-emerald-900/30 rounded-2xl p-6 shadow-2xl relative overflow-hidden">
                                <div className="absolute inset-0 bg-emerald-500/5 pointer-events-none" />
                                <h2 className="text-2xl font-bold text-emerald-400 mb-4 flex items-center justify-center gap-2">
                                    🧘 Grounding
                                </h2>
                                <ul className="space-y-4 text-left">
                                    {groundingTechniques.map((tech, i) => (
                                        <li key={i} className="flex items-center gap-3 text-emerald-100/80 text-lg">
                                            {tech}
                                        </li>
                                    ))}
                                </ul>
                                <div className="mt-8">
                                    <div className="text-center text-slate-400 text-sm mb-2">Breathe In... (4s)</div>
                                    <div className="h-2 bg-slate-800 rounded-full overflow-hidden w-full max-w-xs mx-auto">
                                        <motion.div
                                            className="h-full bg-emerald-500"
                                            animate={{ x: [-300, 0, 0, 300] }}
                                            transition={{ repeat: Infinity, duration: 8, ease: "linear" }}
                                        />
                                    </div>
                                    <div className="text-center text-slate-400 text-sm mt-2">Breathe Out... (4s)</div>
                                </div>
                            </div>
                        </div>

                        <button
                            onClick={() => setIsActive(false)}
                            className="mt-12 px-8 py-3 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg font-bold border border-slate-600 transition-all uppercase tracking-widest"
                        >
                            Deactivate Shield
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
};

export default PanicButton;
