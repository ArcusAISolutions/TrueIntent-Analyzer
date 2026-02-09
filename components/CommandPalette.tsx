import React, { useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface CommandPaletteProps {
    isOpen: boolean;
    onClose: () => void;
    onCommand: (command: string) => void;
}

const COMMANDS = [
    { id: 'analyze', label: 'Start Analysis', shortcut: '⌘ Enter', icon: '🔍', category: 'Actions' },
    { id: 'clear', label: 'Clear Input', shortcut: '⌘ K', icon: '🗑️', category: 'Actions' },
    { id: 'ghost', label: 'Toggle Ghost Mode', shortcut: '⌘ G', icon: '👻', category: 'Privacy' },
    { id: 'export', label: 'Export Dossier', shortcut: '⌘ E', icon: '📄', category: 'Export' },
    { id: 'history', label: 'Search History', shortcut: '⌘ H', icon: '📚', category: 'Navigation' },
    { id: 'style-objective', label: 'Style: Objective', shortcut: '1', icon: '⚖️', category: 'Analysis Style' },
    { id: 'style-brutal', label: 'Style: Brutally Honest', shortcut: '2', icon: '🔥', category: 'Analysis Style' },
    { id: 'style-empathetic', label: 'Style: Empathetic', shortcut: '3', icon: '💚', category: 'Analysis Style' },
    { id: 'style-truth', label: 'Style: Truth Serum', shortcut: '4', icon: '💉', category: 'Analysis Style' },
    { id: 'help', label: 'Show Shortcuts', shortcut: '?', icon: '❓', category: 'Help' },
];

const CommandPalette: React.FC<CommandPaletteProps> = ({ isOpen, onClose, onCommand }) => {
    const [query, setQuery] = useState('');
    const [selectedIndex, setSelectedIndex] = useState(0);

    const filteredCommands = COMMANDS.filter(cmd =>
        cmd.label.toLowerCase().includes(query.toLowerCase()) ||
        cmd.category.toLowerCase().includes(query.toLowerCase())
    );

    const groupedCommands = filteredCommands.reduce((acc, cmd) => {
        if (!acc[cmd.category]) acc[cmd.category] = [];
        acc[cmd.category].push(cmd);
        return acc;
    }, {} as Record<string, typeof COMMANDS>);

    useEffect(() => {
        setSelectedIndex(0);
    }, [query]);

    const handleKeyDown = useCallback((e: KeyboardEvent) => {
        if (!isOpen) return;

        if (e.key === 'ArrowDown') {
            e.preventDefault();
            setSelectedIndex(i => Math.min(i + 1, filteredCommands.length - 1));
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setSelectedIndex(i => Math.max(i - 1, 0));
        } else if (e.key === 'Enter') {
            e.preventDefault();
            if (filteredCommands[selectedIndex]) {
                onCommand(filteredCommands[selectedIndex].id);
                onClose();
            }
        } else if (e.key === 'Escape') {
            onClose();
        }
    }, [isOpen, filteredCommands, selectedIndex, onCommand, onClose]);

    useEffect(() => {
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [handleKeyDown]);

    useEffect(() => {
        if (isOpen) {
            setQuery('');
            setSelectedIndex(0);
        }
    }, [isOpen]);

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
                    />

                    {/* Modal */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: -20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: -20 }}
                        className="fixed top-[20%] left-1/2 -translate-x-1/2 w-full max-w-xl z-50"
                    >
                        <div className="glass-elevated rounded-2xl overflow-hidden shadow-2xl mx-4">
                            {/* Search Input */}
                            <div className="p-4 border-b border-white/10">
                                <div className="flex items-center gap-3">
                                    <svg className="w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                    </svg>
                                    <input
                                        type="text"
                                        value={query}
                                        onChange={(e) => setQuery(e.target.value)}
                                        placeholder="Type a command or search..."
                                        autoFocus
                                        className="flex-1 bg-transparent text-white placeholder-slate-500 outline-none text-lg"
                                    />
                                    <span className="kbd-badge text-slate-400">ESC</span>
                                </div>
                            </div>

                            {/* Commands List */}
                            <div className="max-h-80 overflow-y-auto py-2">
                                {Object.entries(groupedCommands).map(([category, commands]) => (
                                    <div key={category}>
                                        <div className="px-4 py-2">
                                            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                                                {category}
                                            </span>
                                        </div>
                                        {commands.map((cmd) => {
                                            const globalIndex = filteredCommands.indexOf(cmd);
                                            const isSelected = globalIndex === selectedIndex;
                                            return (
                                                <button
                                                    key={cmd.id}
                                                    onClick={() => {
                                                        onCommand(cmd.id);
                                                        onClose();
                                                    }}
                                                    className={`w-full px-4 py-3 flex items-center justify-between transition-colors ${isSelected
                                                            ? 'bg-indigo-600/30 text-white'
                                                            : 'text-slate-300 hover:bg-white/5'
                                                        }`}
                                                >
                                                    <div className="flex items-center gap-3">
                                                        <span className="text-xl">{cmd.icon}</span>
                                                        <span className="font-medium">{cmd.label}</span>
                                                    </div>
                                                    <span className="kbd-badge text-slate-400">{cmd.shortcut}</span>
                                                </button>
                                            );
                                        })}
                                    </div>
                                ))}

                                {filteredCommands.length === 0 && (
                                    <div className="px-4 py-8 text-center text-slate-500">
                                        No commands found for "{query}"
                                    </div>
                                )}
                            </div>

                            {/* Footer */}
                            <div className="px-4 py-3 border-t border-white/10 flex items-center justify-between text-xs text-slate-500">
                                <div className="flex items-center gap-4">
                                    <span className="flex items-center gap-1">
                                        <span className="kbd-badge">↑</span>
                                        <span className="kbd-badge">↓</span>
                                        Navigate
                                    </span>
                                    <span className="flex items-center gap-1">
                                        <span className="kbd-badge">↵</span>
                                        Select
                                    </span>
                                </div>
                                <span className="text-indigo-400 font-medium">TrueIntent Command Palette</span>
                            </div>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
};

// Hook for keyboard shortcuts
export const useKeyboardShortcuts = (handlers: Record<string, () => void>) => {
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            // Command/Ctrl + K for Command Palette
            if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
                e.preventDefault();
                handlers['palette']?.();
            }
            // Command/Ctrl + Enter for Analyze
            if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
                e.preventDefault();
                handlers['analyze']?.();
            }
            // Command/Ctrl + G for Ghost Mode
            if ((e.metaKey || e.ctrlKey) && e.key === 'g') {
                e.preventDefault();
                handlers['ghost']?.();
            }
            // ? for help
            if (e.key === '?' && !e.target?.toString().includes('input')) {
                e.preventDefault();
                handlers['palette']?.();
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [handlers]);
};

export default CommandPalette;
