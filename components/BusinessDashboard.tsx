import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { AnalysisSession } from '../types';
import ClientManager from './ClientManager';
import UsageAnalytics from './UsageAnalytics';
import ClientManager from './ClientManager';
import UsageAnalytics from './UsageAnalytics';
import AuditLog, { logAudit } from './AuditLog';

interface BusinessDashboardProps {
    sessions: AnalysisSession[];
    onSelectSession: (id: string) => void;
    clients: Client[];
    onAddClient: (client: Client) => void;
    onDeleteClient: (id: string) => void;
    onAssignSession: (clientId: string, sessionId: string) => void;
}

type Tab = 'analytics' | 'clients' | 'audit';

const TAB_CONFIG: Record<Tab, { label: string; icon: string }> = {
    analytics: { label: 'Analytics', icon: '📊' },
    clients: { label: 'Clients', icon: '👥' },
    audit: { label: 'Audit Log', icon: '📋' },
};

const BusinessDashboard: React.FC<BusinessDashboardProps> = ({
    sessions,
    onSelectSession,
    clients,
    onAddClient,
    onDeleteClient,
    onAssignSession
}) => {
    const [activeTab, setActiveTab] = useState<Tab>('analytics');
    const [isCollapsed, setIsCollapsed] = useState(false);

    return (
        <div className="bg-slate-900/50 rounded-2xl border border-white/5 overflow-hidden">
            {/* Header */}
            <div className="bg-gradient-to-r from-indigo-600/20 to-purple-600/20 p-4 border-b border-white/10">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-white/10 rounded-lg">
                            <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                            </svg>
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-white">Business Dashboard</h2>
                            <p className="text-xs text-slate-400">Manage clients, track analytics, and maintain compliance</p>
                        </div>
                    </div>
                    <button
                        onClick={() => {
                            const newCollapsedState = !isCollapsed;
                            setIsCollapsed(newCollapsedState);
                            logAudit('dashboard_viewed', newCollapsedState ? 'Collapsed Business Dashboard Header' : 'Expanded Business Dashboard Header');
                        }}
                        className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                    >
                        <svg className={`w-5 h-5 text-white transition-transform ${isCollapsed ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                    </button>
                </div>
            </div>

            {!isCollapsed && (
                <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                >
                    {/* Tabs */}
                    <div className="flex border-b border-white/10 px-4">
                        {Object.entries(TAB_CONFIG).map(([key, config]) => (
                            <button
                                key={key}
                                onClick={() => {
                                    setActiveTab(key as Tab);
                                    logAudit('dashboard_viewed', `Switched to ${config.label} Tab`);
                                }}
                                className={`px-4 py-3 text-sm font-medium transition-colors relative ${activeTab === key
                                    ? 'text-white'
                                    : 'text-slate-400 hover:text-white'
                                    }`}
                            >
                                <span className="flex items-center gap-2">
                                    {config.icon} {config.label}
                                </span>
                                {activeTab === key && (
                                    <motion.div
                                        layoutId="tab-indicator"
                                        className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-500"
                                    />
                                )}
                            </button>
                        ))}
                    </div>

                    {/* Content */}
                    <div className="p-4">
                        {activeTab === 'analytics' && (
                            <UsageAnalytics sessions={sessions} />
                        )}
                        {activeTab === 'clients' && (
                            <ClientManager
                                sessions={sessions}
                                onSelectSession={onSelectSession}
                                clients={clients}
                                onAddClient={onAddClient}
                                onDeleteClient={onDeleteClient}
                                onAssignSession={onAssignSession}
                            />
                        )}
                        {activeTab === 'audit' && (
                            <AuditLog />
                        )}
                    </div>
                </motion.div>
            )}
        </div>
    );
};

export default BusinessDashboard;
