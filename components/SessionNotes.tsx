import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface SessionNotesProps {
    sessionId: string;
    onSave?: (notes: SessionNote[]) => void;
}

interface SessionNote {
    id: string;
    content: string;
    createdAt: Date;
    updatedAt: Date;
    isPinned: boolean;
    category: 'observation' | 'recommendation' | 'follow-up' | 'general';
}

const CATEGORY_CONFIG = {
    observation: { icon: '👁️', label: 'Observation', color: 'blue' },
    recommendation: { icon: '💡', label: 'Recommendation', color: 'yellow' },
    'follow-up': { icon: '📌', label: 'Follow-up', color: 'red' },
    general: { icon: '📝', label: 'General', color: 'slate' },
};

const SessionNotes: React.FC<SessionNotesProps> = ({ sessionId, onSave }) => {
    const [notes, setNotes] = useState<SessionNote[]>([]);
    const [isAdding, setIsAdding] = useState(false);
    const [newNote, setNewNote] = useState('');
    const [newCategory, setNewCategory] = useState<SessionNote['category']>('general');
    const [editingId, setEditingId] = useState<string | null>(null);

    // Load notes from localStorage
    useEffect(() => {
        const saved = localStorage.getItem(`trueintent_notes_${sessionId}`);
        if (saved) {
            setNotes(JSON.parse(saved));
        }
    }, [sessionId]);

    // Save notes to localStorage
    useEffect(() => {
        localStorage.setItem(`trueintent_notes_${sessionId}`, JSON.stringify(notes));
        onSave?.(notes);
    }, [notes, sessionId, onSave]);

    const handleAddNote = () => {
        if (!newNote.trim()) return;

        const note: SessionNote = {
            id: Date.now().toString(),
            content: newNote,
            createdAt: new Date(),
            updatedAt: new Date(),
            isPinned: false,
            category: newCategory,
        };

        setNotes(prev => [note, ...prev]);
        setNewNote('');
        setNewCategory('general');
        setIsAdding(false);
    };

    const handleUpdateNote = (id: string, content: string) => {
        setNotes(prev => prev.map(n =>
            n.id === id ? { ...n, content, updatedAt: new Date() } : n
        ));
        setEditingId(null);
    };

    const handleDeleteNote = (id: string) => {
        setNotes(prev => prev.filter(n => n.id !== id));
    };

    const handleTogglePin = (id: string) => {
        setNotes(prev => prev.map(n =>
            n.id === id ? { ...n, isPinned: !n.isPinned } : n
        ));
    };

    const sortedNotes = [...notes].sort((a, b) => {
        if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1;
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

    return (
        <div className="bg-slate-900/50 rounded-2xl p-6 border border-white/5">
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-amber-500/20 rounded-lg">
                        <svg className="w-5 h-5 text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                    </div>
                    <div>
                        <h3 className="text-lg font-bold text-white">Session Notes</h3>
                        <p className="text-xs text-slate-400">{notes.length} notes</p>
                    </div>
                </div>
                <button
                    onClick={() => setIsAdding(true)}
                    className="px-3 py-1.5 bg-amber-600 hover:bg-amber-500 text-white text-sm font-medium rounded-lg transition-colors flex items-center gap-1"
                >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                    Add Note
                </button>
            </div>

            {/* Add Note Form */}
            <AnimatePresence>
                {isAdding && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="mb-4 overflow-hidden"
                    >
                        <div className="p-4 bg-slate-800/50 rounded-xl border border-white/10">
                            <div className="flex gap-2 mb-3">
                                {Object.entries(CATEGORY_CONFIG).map(([key, config]) => (
                                    <button
                                        key={key}
                                        onClick={() => setNewCategory(key as SessionNote['category'])}
                                        className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${newCategory === key
                                                ? `bg-${config.color}-500/20 text-${config.color}-300 border border-${config.color}-500/50`
                                                : 'bg-slate-700 text-slate-400 border border-transparent'
                                            }`}
                                    >
                                        {config.icon} {config.label}
                                    </button>
                                ))}
                            </div>
                            <textarea
                                value={newNote}
                                onChange={(e) => setNewNote(e.target.value)}
                                placeholder="Enter your note..."
                                className="w-full px-4 py-3 bg-slate-900 border border-white/10 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500/50 resize-none"
                                rows={3}
                                autoFocus
                            />
                            <div className="flex gap-2 mt-3">
                                <button
                                    onClick={() => setIsAdding(false)}
                                    className="flex-1 px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleAddNote}
                                    className="flex-1 px-4 py-2 bg-amber-600 hover:bg-amber-500 text-white rounded-lg transition-colors"
                                >
                                    Save Note
                                </button>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Notes List */}
            <div className="space-y-3 max-h-96 overflow-y-auto">
                {sortedNotes.map((note) => {
                    const config = CATEGORY_CONFIG[note.category];
                    return (
                        <motion.div
                            key={note.id}
                            layout
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className={`p-4 rounded-xl border transition-colors ${note.isPinned
                                    ? 'bg-amber-500/10 border-amber-500/30'
                                    : 'bg-slate-800/50 border-white/5 hover:border-white/20'
                                }`}
                        >
                            <div className="flex items-start justify-between mb-2">
                                <div className="flex items-center gap-2">
                                    <span className="text-sm">{config.icon}</span>
                                    <span className={`px-2 py-0.5 rounded-full text-xs bg-${config.color}-500/20 text-${config.color}-300`}>
                                        {config.label}
                                    </span>
                                    {note.isPinned && <span className="text-amber-400">📌</span>}
                                </div>
                                <div className="flex items-center gap-1">
                                    <button
                                        onClick={() => handleTogglePin(note.id)}
                                        className="p-1 hover:bg-white/10 rounded transition-colors text-slate-400 hover:text-amber-400"
                                        title={note.isPinned ? 'Unpin' : 'Pin'}
                                    >
                                        <svg className="w-4 h-4" fill={note.isPinned ? 'currentColor' : 'none'} viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
                                        </svg>
                                    </button>
                                    <button
                                        onClick={() => setEditingId(note.id)}
                                        className="p-1 hover:bg-white/10 rounded transition-colors text-slate-400 hover:text-white"
                                    >
                                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                                        </svg>
                                    </button>
                                    <button
                                        onClick={() => handleDeleteNote(note.id)}
                                        className="p-1 hover:bg-white/10 rounded transition-colors text-slate-400 hover:text-red-400"
                                    >
                                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                        </svg>
                                    </button>
                                </div>
                            </div>

                            {editingId === note.id ? (
                                <div>
                                    <textarea
                                        defaultValue={note.content}
                                        className="w-full px-3 py-2 bg-slate-900 border border-white/10 rounded-lg text-white resize-none focus:outline-none focus:ring-2 focus:ring-amber-500/50"
                                        rows={3}
                                        autoFocus
                                        onBlur={(e) => handleUpdateNote(note.id, e.target.value)}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter' && e.ctrlKey) {
                                                handleUpdateNote(note.id, e.currentTarget.value);
                                            }
                                            if (e.key === 'Escape') {
                                                setEditingId(null);
                                            }
                                        }}
                                    />
                                    <p className="text-xs text-slate-500 mt-1">Ctrl+Enter to save, Esc to cancel</p>
                                </div>
                            ) : (
                                <p className="text-sm text-slate-300 whitespace-pre-wrap">{note.content}</p>
                            )}

                            <p className="text-xs text-slate-500 mt-2">
                                {new Date(note.createdAt).toLocaleDateString('en-US', {
                                    month: 'short',
                                    day: 'numeric',
                                    hour: '2-digit',
                                    minute: '2-digit',
                                })}
                                {note.updatedAt !== note.createdAt && ' (edited)'}
                            </p>
                        </motion.div>
                    );
                })}

                {notes.length === 0 && !isAdding && (
                    <div className="text-center py-8 text-slate-500">
                        <p className="mb-2">No notes yet</p>
                        <button
                            onClick={() => setIsAdding(true)}
                            className="text-amber-400 hover:text-amber-300 text-sm"
                        >
                            Add your first note →
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default SessionNotes;
