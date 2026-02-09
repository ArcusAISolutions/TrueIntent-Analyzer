import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';

interface AuditEntry {
    id: string;
    timestamp: Date;
    action: 'analysis_run' | 'session_viewed' | 'session_deleted' | 'client_created' | 'client_deleted' | 'report_generated' | 'export' | 'settings_changed' | 'login' | 'logout';
    details: string;
    metadata?: Record<string, any>;
}

interface AuditLogProps {
    maxEntries?: number;
}

const ACTION_CONFIG: Record<AuditEntry['action'], { icon: string; label: string; color: string }> = {
    analysis_run: { icon: '🔍', label: 'Analysis Run', color: 'indigo' },
    session_viewed: { icon: '👁️', label: 'Session Viewed', color: 'blue' },
    session_deleted: { icon: '🗑️', label: 'Session Deleted', color: 'red' },
    client_created: { icon: '👤', label: 'Client Created', color: 'green' },
    client_deleted: { icon: '👤', label: 'Client Deleted', color: 'red' },
    report_generated: { icon: '📄', label: 'Report Generated', color: 'purple' },
    export: { icon: '📤', label: 'Data Exported', color: 'cyan' },
    settings_changed: { icon: '⚙️', label: 'Settings Changed', color: 'slate' },
    login: { icon: '🔐', label: 'Login', color: 'green' },
    logout: { icon: '🚪', label: 'Logout', color: 'yellow' },
};

// Global audit logger
const AUDIT_KEY = 'trueintent_audit_log';
const MAX_ENTRIES = 1000;

export const logAudit = (action: AuditEntry['action'], details: string, metadata?: Record<string, any>) => {
    const entry: AuditEntry = {
        id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
        timestamp: new Date(),
        action,
        details,
        metadata,
    };

    const existing = JSON.parse(localStorage.getItem(AUDIT_KEY) || '[]');
    const updated = [entry, ...existing].slice(0, MAX_ENTRIES);
    localStorage.setItem(AUDIT_KEY, JSON.stringify(updated));

    // Dispatch custom event for real-time updates
    window.dispatchEvent(new CustomEvent('audit-log-update', { detail: entry }));
};

const AuditLog: React.FC<AuditLogProps> = ({ maxEntries = 100 }) => {
    const [entries, setEntries] = useState<AuditEntry[]>([]);
    const [filter, setFilter] = useState<AuditEntry['action'] | 'all'>('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [isExpanded, setIsExpanded] = useState(false);

    // Load entries
    useEffect(() => {
        const loadEntries = () => {
            const saved = JSON.parse(localStorage.getItem(AUDIT_KEY) || '[]');
            setEntries(saved.slice(0, maxEntries));
        };

        loadEntries();

        // Listen for updates
        const handleUpdate = () => loadEntries();
        window.addEventListener('audit-log-update', handleUpdate);
        return () => window.removeEventListener('audit-log-update', handleUpdate);
    }, [maxEntries]);

    const filteredEntries = entries.filter(entry => {
        const matchesFilter = filter === 'all' || entry.action === filter;
        const matchesSearch = searchQuery === '' ||
            entry.details.toLowerCase().includes(searchQuery.toLowerCase()) ||
            ACTION_CONFIG[entry.action].label.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesFilter && matchesSearch;
    });

    const handleClearLog = () => {
        if (confirm('Are you sure you want to clear the audit log? This cannot be undone.')) {
            localStorage.setItem(AUDIT_KEY, '[]');
            setEntries([]);
            logAudit('settings_changed', 'Audit log cleared');
        }
    };

    const handleExportLog = () => {
        const data = JSON.stringify(entries, null, 2);
        const blob = new Blob([data], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `trueintent-audit-${new Date().toISOString().split('T')[0]}.json`;
        a.click();
        URL.revokeObjectURL(url);
        logAudit('export', 'Audit log exported');
    };

    const formatTime = (date: Date) => {
        const d = new Date(date);
        return d.toLocaleString('en-US', {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
        });
    };

    return (
        <div className="bg-slate-900/50 rounded-2xl p-6 border border-white/5">
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-slate-500/20 rounded-lg">
                        <svg className="w-5 h-5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                    </div>
                    <div>
                        <h3 className="text-lg font-bold text-white">Audit Log</h3>
                        <p className="text-xs text-slate-400">{entries.length} entries tracked</p>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <button
                        onClick={handleExportLog}
                        className="px-3 py-1.5 bg-slate-700 hover:bg-slate-600 text-white text-sm rounded-lg transition-colors"
                        title="Export Log"
                    >
                        📤 Export
                    </button>
                    <button
                        onClick={handleClearLog}
                        className="px-3 py-1.5 bg-red-900/50 hover:bg-red-900 text-red-300 text-sm rounded-lg transition-colors"
                        title="Clear Log"
                    >
                        🗑️ Clear
                    </button>
                    <button
                        onClick={() => setIsExpanded(!isExpanded)}
                        className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                    >
                        <svg className={`w-5 h-5 text-slate-400 transition-transform ${isExpanded ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                    </button>
                </div>
            </div>

            {isExpanded && (
                <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                >
                    {/* Filters */}
                    <div className="flex gap-3 mb-4">
                        <div className="flex-1">
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Search logs..."
                                className="w-full px-4 py-2 bg-slate-800 border border-white/10 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 text-sm"
                            />
                        </div>
                        <select
                            value={filter}
                            onChange={(e) => setFilter(e.target.value as any)}
                            className="px-4 py-2 bg-slate-800 border border-white/10 rounded-lg text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                        >
                            <option value="all">All Actions</option>
                            {Object.entries(ACTION_CONFIG).map(([key, config]) => (
                                <option key={key} value={key}>{config.label}</option>
                            ))}
                        </select>
                    </div>

                    {/* Entries */}
                    <div className="space-y-2 max-h-80 overflow-y-auto">
                        {filteredEntries.map((entry) => {
                            const config = ACTION_CONFIG[entry.action];
                            return (
                                <motion.div
                                    key={entry.id}
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    className="flex items-start gap-3 p-3 bg-slate-800/50 rounded-lg border border-white/5 hover:border-white/10 transition-colors group"
                                >
                                    <span className="text-lg">{config.icon}</span>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2">
                                            <span className={`px-2 py-0.5 rounded-full text-xs bg-${config.color}-500/20 text-${config.color}-300`}>
                                                {config.label}
                                            </span>
                                            <span className="text-xs text-slate-500">{formatTime(entry.timestamp)}</span>
                                        </div>
                                        <p className="text-sm text-slate-300 mt-1 truncate group-hover:whitespace-normal">
                                            {entry.details}
                                        </p>
                                        {entry.metadata && Object.keys(entry.metadata).length > 0 && (
                                            <div className="mt-1 flex flex-wrap gap-1">
                                                {Object.entries(entry.metadata).map(([key, value]) => (
                                                    <span key={key} className="text-xs text-slate-500 bg-slate-700 px-1.5 py-0.5 rounded">
                                                        {key}: {typeof value === 'object' ? JSON.stringify(value) : String(value)}
                                                    </span>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </motion.div>
                            );
                        })}

                        {filteredEntries.length === 0 && (
                            <div className="text-center py-8 text-slate-500">
                                {searchQuery || filter !== 'all' ? 'No entries match your filters' : 'No audit entries yet'}
                            </div>
                        )}
                    </div>
                </motion.div>
            )}

            {/* Collapsed preview */}
            {!isExpanded && entries.length > 0 && (
                <div className="space-y-1">
                    {entries.slice(0, 3).map((entry) => {
                        const config = ACTION_CONFIG[entry.action];
                        return (
                            <div key={entry.id} className="flex items-center gap-2 text-sm text-slate-400">
                                <span>{config.icon}</span>
                                <span className="truncate flex-1">{entry.details}</span>
                                <span className="text-xs text-slate-500">{formatTime(entry.timestamp)}</span>
                            </div>
                        );
                    })}
                    {entries.length > 3 && (
                        <button
                            onClick={() => setIsExpanded(true)}
                            className="text-xs text-indigo-400 hover:text-indigo-300"
                        >
                            +{entries.length - 3} more entries
                        </button>
                    )}
                </div>
            )}
        </div>
    );
};

export default AuditLog;
