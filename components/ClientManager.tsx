import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AnalysisSession, Client } from '../types';
import { logAudit } from './AuditLog';

interface ClientManagerProps {
    sessions: AnalysisSession[];
    onSelectSession: (id: string) => void;
    clients: Client[];
    onAddClient: (client: Client) => void;
    onDeleteClient: (id: string) => void;
    onAssignSession: (clientId: string, sessionId: string) => void;
}

const ClientManager: React.FC<ClientManagerProps> = ({
    sessions,
    onSelectSession,
    clients,
    onAddClient,
    onDeleteClient,
    onAssignSession
}) => {
    const [isAddingClient, setIsAddingClient] = useState(false);
    const [selectedClient, setSelectedClient] = useState<Client | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [newClient, setNewClient] = useState({ name: '', email: '', phone: '', notes: '', tags: '' });

    const handleAddClient = () => {
        if (!newClient.name.trim()) return;

        const client: Client = {
            id: Date.now().toString(),
            name: newClient.name,
            email: newClient.email || undefined,
            phone: newClient.phone || undefined,
            notes: newClient.notes,
            createdAt: new Date(),
            sessionIds: [],
            tags: newClient.tags.split(',').map(t => t.trim()).filter(Boolean),
            riskLevel: 'low',
        };

        onAddClient(client);
        setNewClient({ name: '', email: '', phone: '', notes: '', tags: '' });
        setIsAddingClient(false);
    };

    const handleDeleteClient = (id: string) => {
        onDeleteClient(id);
        if (selectedClient?.id === id) setSelectedClient(null);
    };

    const handleAssignSession = (clientId: string, sessionId: string) => {
        onAssignSession(clientId, sessionId);
    };

    const getRiskColor = (risk: string) => {
        switch (risk) {
            case 'critical': return 'bg-red-500';
            case 'high': return 'bg-orange-500';
            case 'medium': return 'bg-yellow-500';
            default: return 'bg-green-500';
        }
    };

    const filteredClients = clients.filter(c =>
        c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()))
    );

    const unassignedSessions = sessions.filter(s =>
        !clients.some(c => c.sessionIds.includes(s.id))
    );

    return (
        <div className="bg-slate-900/50 rounded-2xl p-6 border border-white/5">
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-500/20 rounded-lg">
                        <svg className="w-5 h-5 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                        </svg>
                    </div>
                    <div>
                        <h3 className="text-lg font-bold text-white">Client Management</h3>
                        <p className="text-xs text-slate-400">{clients.length} clients · {unassignedSessions.length} unassigned sessions</p>
                    </div>
                </div>
                <button
                    onClick={() => setIsAddingClient(true)}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium rounded-lg transition-colors flex items-center gap-2"
                >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                    Add Client
                </button>
            </div>

            {/* Search */}
            <div className="relative mb-4">
                <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search clients..."
                    className="w-full pl-10 pr-4 py-2 bg-slate-800/50 border border-white/10 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                />
            </div>

            {/* Client List */}
            <div className="space-y-2 max-h-80 overflow-y-auto">
                {filteredClients.map((client) => (
                    <motion.div
                        key={client.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`p-4 rounded-xl border cursor-pointer transition-all ${selectedClient?.id === client.id
                            ? 'bg-blue-500/20 border-blue-500/50'
                            : 'bg-slate-800/50 border-white/5 hover:border-white/20'
                            }`}
                        onClick={() => setSelectedClient(client)}
                    >
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-bold">
                                    {client.name.charAt(0).toUpperCase()}
                                </div>
                                <div>
                                    <h4 className="font-semibold text-white">{client.name}</h4>
                                    <p className="text-xs text-slate-400">{client.sessionIds.length} sessions</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className={`w-2 h-2 rounded-full ${getRiskColor(client.riskLevel)}`} />
                                <span className="text-xs text-slate-400 capitalize">{client.riskLevel}</span>
                            </div>
                        </div>
                        {client.tags.length > 0 && (
                            <div className="flex flex-wrap gap-1 mt-2">
                                {client.tags.map((tag, i) => (
                                    <span key={i} className="px-2 py-0.5 bg-slate-700 rounded-full text-xs text-slate-300">
                                        {tag}
                                    </span>
                                ))}
                            </div>
                        )}
                    </motion.div>
                ))}

                {filteredClients.length === 0 && (
                    <div className="text-center py-8 text-slate-500">
                        {searchQuery ? 'No clients match your search' : 'No clients yet. Add your first client!'}
                    </div>
                )}
            </div>

            {/* Add Client Modal */}
            <AnimatePresence>
                {isAddingClient && (
                    <>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
                            onClick={() => setIsAddingClient(false)}
                        />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-md z-50"
                        >
                            <div className="bg-slate-900 rounded-2xl p-6 border border-white/10 shadow-2xl mx-4">
                                <h3 className="text-xl font-bold text-white mb-4">Add New Client</h3>
                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-medium text-slate-400 mb-1">Name *</label>
                                        <input
                                            type="text"
                                            value={newClient.name}
                                            onChange={(e) => setNewClient(prev => ({ ...prev, name: e.target.value }))}
                                            className="w-full px-4 py-2 bg-slate-800 border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                                            placeholder="Client name"
                                        />
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-slate-400 mb-1">Email</label>
                                            <input
                                                type="email"
                                                value={newClient.email}
                                                onChange={(e) => setNewClient(prev => ({ ...prev, email: e.target.value }))}
                                                className="w-full px-4 py-2 bg-slate-800 border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                                                placeholder="email@example.com"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-slate-400 mb-1">Phone</label>
                                            <input
                                                type="tel"
                                                value={newClient.phone}
                                                onChange={(e) => setNewClient(prev => ({ ...prev, phone: e.target.value }))}
                                                className="w-full px-4 py-2 bg-slate-800 border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                                                placeholder="(555) 123-4567"
                                            />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-400 mb-1">Tags (comma-separated)</label>
                                        <input
                                            type="text"
                                            value={newClient.tags}
                                            onChange={(e) => setNewClient(prev => ({ ...prev, tags: e.target.value }))}
                                            className="w-full px-4 py-2 bg-slate-800 border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                                            placeholder="therapy, couples, high-priority"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-400 mb-1">Notes</label>
                                        <textarea
                                            value={newClient.notes}
                                            onChange={(e) => setNewClient(prev => ({ ...prev, notes: e.target.value }))}
                                            className="w-full px-4 py-2 bg-slate-800 border border-white/10 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500/50 resize-none"
                                            rows={3}
                                            placeholder="Private notes about this client..."
                                        />
                                    </div>
                                </div>
                                <div className="flex gap-3 mt-6">
                                    <button
                                        onClick={() => setIsAddingClient(false)}
                                        className="flex-1 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg transition-colors"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        onClick={handleAddClient}
                                        className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg transition-colors"
                                    >
                                        Add Client
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>

            {/* Selected Client Details */}
            {selectedClient && (
                <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="mt-4 p-4 bg-slate-800/50 rounded-xl border border-white/10"
                >
                    <div className="flex items-center justify-between mb-3">
                        <h4 className="font-bold text-white">{selectedClient.name}'s Sessions</h4>
                        <button
                            onClick={() => handleDeleteClient(selectedClient.id)}
                            className="text-red-400 hover:text-red-300 text-xs"
                        >
                            Delete Client
                        </button>
                    </div>

                    {selectedClient.sessionIds.length > 0 ? (
                        <div className="space-y-2">
                            {selectedClient.sessionIds.map(sessionId => {
                                const session = sessions.find(s => s.id === sessionId);
                                if (!session) return null;
                                return (
                                    <button
                                        key={sessionId}
                                        onClick={() => onSelectSession(sessionId)}
                                        className="w-full p-2 bg-slate-700/50 hover:bg-slate-700 rounded-lg text-left transition-colors"
                                    >
                                        <p className="text-sm text-white truncate">{session.conversationText.slice(0, 50)}...</p>
                                        <p className="text-xs text-slate-400">{new Date(session.timestamp).toLocaleDateString()}</p>
                                    </button>
                                );
                            })}
                        </div>
                    ) : (
                        <p className="text-sm text-slate-500">No sessions assigned yet</p>
                    )}

                    {unassignedSessions.length > 0 && (
                        <div className="mt-4">
                            <p className="text-xs text-slate-400 mb-2">Assign a session:</p>
                            <select
                                onChange={(e) => {
                                    if (e.target.value) {
                                        handleAssignSession(selectedClient.id, e.target.value);
                                        e.target.value = '';
                                    }
                                }}
                                className="w-full px-3 py-2 bg-slate-700 border border-white/10 rounded-lg text-white text-sm"
                            >
                                <option value="">Select a session to assign...</option>
                                {unassignedSessions.map(s => (
                                    <option key={s.id} value={s.id}>
                                        {new Date(s.timestamp).toLocaleDateString()} - {s.conversationText.slice(0, 30)}...
                                    </option>
                                ))}
                            </select>
                        </div>
                    )}
                </motion.div>
            )}
        </div>
    );
};

export default ClientManager;
