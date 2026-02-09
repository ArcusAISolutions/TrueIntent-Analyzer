import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AnalysisResultData } from '../types';
import { simulateReply } from '../services/geminiService';

interface WargameSimulatorProps {
    analysisData: AnalysisResultData;
}

interface ChatMessage {
    role: 'user' | 'simulator';
    text: string;
}

const WargameSimulator: React.FC<WargameSimulatorProps> = ({ analysisData }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [input, setInput] = useState('');
    const [isSimulating, setIsSimulating] = useState(false);

    const startSimulation = () => {
        setIsOpen(true);
        // Initial provocation by the simulator based on profile
        const initialGreeting = analysisData.narcissism_phase === 'Love Bombing'
            ? "Oh, there you are! I was just thinking about how perfect we are together. What's up?"
            : "What do you want now? I'm busy.";
        setMessages([{ role: 'simulator', text: initialGreeting }]);
    };

    const handleSendMessage = async () => {
        if (!input.trim()) return;

        const userMsg = input;
        setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
        setInput('');
        setIsSimulating(true);

        try {
            // Include recent history for context
            const history = messages.slice(-5).map(m => ({ role: m.role, text: m.text }));
            history.push({ role: 'user', text: userMsg });

            const reply = await simulateReply(history, analysisData);

            setMessages(prev => [...prev, { role: 'simulator', text: reply }]);
        } catch (error) {
            console.error("Simulation error:", error);
            setMessages(prev => [...prev, { role: 'simulator', text: "(Connection Lost: The simulation de-synchronized.)" }]);
        } finally {
            setIsSimulating(false);
        }
    };

    return (
        <>
            <div className="mt-8 border-t border-slate-700 pt-6">
                <h3 className="text-xl font-bold text-slate-100 flex items-center gap-2 mb-4">
                    🔮 Operation Oracle: The Wargame
                </h3>
                <p className="text-slate-400 mb-4">
                    Simulate a conflict before it happens. Test your response against their AI profile.
                </p>
                <button
                    onClick={startSimulation}
                    className="w-full py-4 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 font-bold text-white shadow-lg hover:shadow-indigo-500/30 transition-all border border-violet-500/50"
                >
                    ENTER SIMULATION MODE
                </button>
            </div>

            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm"
                    >
                        <div className="w-full max-w-2xl bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[80vh]">
                            <div className="p-4 border-b border-slate-700 bg-slate-800 flex justify-between items-center">
                                <div>
                                    <h3 className="font-bold text-white">Wargame Simulator 2.0</h3>
                                    <p className="text-xs text-purple-400">
                                        Opponent: AI Clone (Narcissism: {analysisData.dark_triad?.narcissism || 50}%)
                                    </p>
                                </div>
                                <button onClick={() => setIsOpen(false)} className="text-slate-400 hover:text-white">✕</button>
                            </div>

                            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-950/50">
                                {messages.map((msg, idx) => (
                                    <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                        <div className={`max-w-[80%] p-3 rounded-lg ${msg.role === 'user'
                                            ? 'bg-blue-600 text-white rounded-br-none'
                                            : 'bg-slate-700 text-slate-200 rounded-bl-none border border-red-500/30'
                                            }`}>
                                            {msg.text}
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="p-4 bg-slate-800 border-t border-slate-700 flex gap-2">
                                <input
                                    type="text"
                                    className="flex-1 bg-slate-900 border border-slate-600 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-indigo-500"
                                    placeholder="Type your response..."
                                    value={input}
                                    onChange={(e) => setInput(e.target.value)}
                                    onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                                />
                                <button
                                    onClick={handleSendMessage}
                                    disabled={isSimulating}
                                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg font-bold disabled:opacity-50"
                                >
                                    SEND
                                </button>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
};

export default WargameSimulator;
