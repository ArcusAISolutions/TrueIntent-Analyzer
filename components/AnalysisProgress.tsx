import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface AnalysisProgressProps {
    isAnalyzing: boolean;
}

const ANALYSIS_STAGES = [
    { id: 0, label: 'Parsing Conversation', icon: '📝', duration: 800 },
    { id: 1, label: 'Detecting Patterns', icon: '🔍', duration: 1000 },
    { id: 2, label: 'Analyzing Psychology', icon: '🧠', duration: 1200 },
    { id: 3, label: 'Computing Threat Level', icon: '⚠️', duration: 800 },
    { id: 4, label: 'Generating Insights', icon: '💡', duration: 1500 },
    { id: 5, label: 'Finalizing Report', icon: '📊', duration: 500 },
];

const AnalysisProgress: React.FC<AnalysisProgressProps> = ({ isAnalyzing }) => {
    const [currentStage, setCurrentStage] = useState(0);
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        if (isAnalyzing) {
            setIsVisible(true);
            setCurrentStage(0);

            let stageIndex = 0;
            const advanceStage = () => {
                if (stageIndex < ANALYSIS_STAGES.length - 1) {
                    stageIndex++;
                    setCurrentStage(stageIndex);
                    setTimeout(advanceStage, ANALYSIS_STAGES[stageIndex].duration);
                }
            };

            const timer = setTimeout(advanceStage, ANALYSIS_STAGES[0].duration);
            return () => clearTimeout(timer);
        } else {
            const hideTimer = setTimeout(() => setIsVisible(false), 500);
            return () => clearTimeout(hideTimer);
        }
    }, [isAnalyzing]);

    const totalProgress = ((currentStage + 1) / ANALYSIS_STAGES.length) * 100;

    return (
        <AnimatePresence>
            {isVisible && (
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    className="bg-slate-900/80 backdrop-blur-xl rounded-2xl p-6 border border-indigo-500/30 shadow-xl shadow-indigo-500/10"
                >
                    {/* Header */}
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-3">
                            <div className="relative">
                                <div className="w-3 h-3 bg-indigo-500 rounded-full animate-pulse" />
                                <div className="absolute inset-0 w-3 h-3 bg-indigo-500 rounded-full animate-ping" />
                            </div>
                            <span className="text-white font-bold">Analysis in Progress</span>
                        </div>
                        <span className="text-indigo-400 font-mono text-sm">
                            {Math.round(totalProgress)}%
                        </span>
                    </div>

                    {/* Progress Bar */}
                    <div className="h-2 bg-slate-800 rounded-full overflow-hidden mb-6">
                        <motion.div
                            className="h-full bg-gradient-to-r from-indigo-600 via-purple-500 to-pink-500 rounded-full"
                            initial={{ width: 0 }}
                            animate={{ width: `${totalProgress}%` }}
                            transition={{ duration: 0.3 }}
                        />
                    </div>

                    {/* Stages */}
                    <div className="grid grid-cols-3 gap-2">
                        {ANALYSIS_STAGES.map((stage, index) => {
                            const isActive = index === currentStage;
                            const isComplete = index < currentStage;

                            return (
                                <motion.div
                                    key={stage.id}
                                    initial={{ opacity: 0.5 }}
                                    animate={{
                                        opacity: isComplete || isActive ? 1 : 0.4,
                                        scale: isActive ? 1.02 : 1,
                                    }}
                                    className={`flex items-center gap-2 p-2 rounded-lg transition-colors ${isActive
                                            ? 'bg-indigo-500/20 border border-indigo-500/50'
                                            : isComplete
                                                ? 'bg-green-500/10 border border-green-500/30'
                                                : 'bg-slate-800/50 border border-transparent'
                                        }`}
                                >
                                    <span className="text-lg">
                                        {isComplete ? '✅' : stage.icon}
                                    </span>
                                    <span className={`text-xs font-medium ${isActive ? 'text-indigo-300' : isComplete ? 'text-green-300' : 'text-slate-500'
                                        }`}>
                                        {stage.label}
                                    </span>
                                    {isActive && (
                                        <motion.div
                                            className="ml-auto flex gap-0.5"
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                        >
                                            <span className="w-1 h-1 bg-indigo-400 rounded-full typing-dot" />
                                            <span className="w-1 h-1 bg-indigo-400 rounded-full typing-dot" />
                                            <span className="w-1 h-1 bg-indigo-400 rounded-full typing-dot" />
                                        </motion.div>
                                    )}
                                </motion.div>
                            );
                        })}
                    </div>

                    {/* Fun Messages */}
                    <motion.p
                        key={currentStage}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="text-center text-xs text-slate-400 mt-4 italic"
                    >
                        {currentStage === 0 && "Reading between the lines..."}
                        {currentStage === 1 && "Looking for hidden agendas..."}
                        {currentStage === 2 && "Consulting the psychology textbooks..."}
                        {currentStage === 3 && "Calculating manipulation probability..."}
                        {currentStage === 4 && "Connecting the dots..."}
                        {currentStage === 5 && "Almost there, preparing your dossier..."}
                    </motion.p>
                </motion.div>
            )}
        </AnimatePresence>
    );
};

export default AnalysisProgress;
