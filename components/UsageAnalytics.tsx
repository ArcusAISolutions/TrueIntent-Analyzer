import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { AnalysisSession } from '../types';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, ResponsiveContainer, XAxis, YAxis, Tooltip } from 'recharts';

interface UsageAnalyticsProps {
    sessions: AnalysisSession[];
}

const COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#f43f5e', '#f97316', '#eab308', '#22c55e', '#14b8a6'];

const UsageAnalytics: React.FC<UsageAnalyticsProps> = ({ sessions }) => {
    const analytics = useMemo(() => {
        const now = new Date();
        const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

        // Sessions by day (last 30 days)
        const dailyData: Record<string, number> = {};
        for (let i = 0; i < 30; i++) {
            const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
            const key = date.toISOString().split('T')[0];
            dailyData[key] = 0;
        }

        sessions.forEach(s => {
            const date = new Date(s.timestamp).toISOString().split('T')[0];
            if (dailyData[date] !== undefined) {
                dailyData[date]++;
            }
        });

        const chartData = Object.entries(dailyData)
            .sort((a, b) => a[0].localeCompare(b[0]))
            .map(([date, count]) => ({
                date: new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
                count,
            }));

        // Relationship type distribution
        const typeDistribution: Record<string, number> = {};
        sessions.forEach(s => {
            const type = s.relationshipType || 'Unknown';
            typeDistribution[type] = (typeDistribution[type] || 0) + 1;
        });

        const pieData = Object.entries(typeDistribution).map(([name, value]) => ({
            name: name.split(' / ')[0], // Shorten labels
            value,
        }));

        // Risk level distribution
        const riskLevels = { low: 0, medium: 0, high: 0, critical: 0 };
        sessions.forEach(s => {
            const dt = s.analysisResult.dark_triad;
            if (dt) {
                const avg = (dt.narcissism + dt.machiavellianism + dt.psychopathy) / 3;
                if (avg > 70) riskLevels.critical++;
                else if (avg > 50) riskLevels.high++;
                else if (avg > 30) riskLevels.medium++;
                else riskLevels.low++;
            }
        });

        // Average sentiment trend
        const sentimentByWeek: Record<string, number[]> = {};
        sessions.forEach(s => {
            const week = Math.floor((now.getTime() - new Date(s.timestamp).getTime()) / (7 * 24 * 60 * 60 * 1000));
            if (week < 4) {
                if (!sentimentByWeek[week]) sentimentByWeek[week] = [];
                sentimentByWeek[week].push(s.analysisResult.sentiment_score || 0);
            }
        });

        const weeklyAvgSentiment = [0, 1, 2, 3].map(week => ({
            week: week === 0 ? 'This Week' : `${week} Week${week > 1 ? 's' : ''} Ago`,
            avgSentiment: sentimentByWeek[week]
                ? Math.round(sentimentByWeek[week].reduce((a, b) => a + b, 0) / sentimentByWeek[week].length)
                : 0,
        })).reverse();

        // Stats
        const totalSessions = sessions.length;
        const sessionsThisWeek = sessions.filter(s => new Date(s.timestamp) >= sevenDaysAgo).length;
        const sessionsThisMonth = sessions.filter(s => new Date(s.timestamp) >= thirtyDaysAgo).length;
        const avgSessionsPerDay = sessionsThisMonth / 30;

        return {
            chartData,
            pieData,
            riskLevels,
            weeklyAvgSentiment,
            totalSessions,
            sessionsThisWeek,
            sessionsThisMonth,
            avgSessionsPerDay,
        };
    }, [sessions]);

    if (sessions.length === 0) {
        return (
            <div className="bg-slate-900/50 rounded-2xl p-6 border border-white/5 text-center">
                <p className="text-slate-400">No analytics available yet. Run some analyses to see metrics!</p>
            </div>
        );
    }

    return (
        <div className="bg-slate-900/50 rounded-2xl p-6 border border-white/5">
            <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-green-500/20 rounded-lg">
                    <svg className="w-5 h-5 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                </div>
                <div>
                    <h3 className="text-lg font-bold text-white">Usage Analytics</h3>
                    <p className="text-xs text-slate-400">Business intelligence dashboard</p>
                </div>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                {[
                    { label: 'Total Sessions', value: analytics.totalSessions, icon: '📊', color: 'indigo' },
                    { label: 'This Week', value: analytics.sessionsThisWeek, icon: '📅', color: 'blue' },
                    { label: 'This Month', value: analytics.sessionsThisMonth, icon: '📆', color: 'purple' },
                    { label: 'Daily Avg', value: analytics.avgSessionsPerDay.toFixed(1), icon: '📈', color: 'green' },
                ].map((kpi, i) => (
                    <motion.div
                        key={kpi.label}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1 }}
                        className={`p-4 rounded-xl bg-${kpi.color}-500/10 border border-${kpi.color}-500/20`}
                    >
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-2xl">{kpi.icon}</span>
                            <span className={`text-2xl font-bold text-${kpi.color}-400`}>{kpi.value}</span>
                        </div>
                        <p className="text-xs text-slate-400">{kpi.label}</p>
                    </motion.div>
                ))}
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Activity Chart */}
                <div className="bg-slate-800/50 rounded-xl p-4 border border-white/5">
                    <h4 className="text-sm font-bold text-white mb-4">Activity (Last 30 Days)</h4>
                    <ResponsiveContainer width="100%" height={150}>
                        <BarChart data={analytics.chartData.slice(-14)}>
                            <XAxis dataKey="date" tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} />
                            <YAxis tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} />
                            <Tooltip
                                contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px' }}
                                labelStyle={{ color: '#f1f5f9' }}
                            />
                            <Bar dataKey="count" fill="#6366f1" radius={[4, 4, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>

                {/* Relationship Types Pie Chart */}
                <div className="bg-slate-800/50 rounded-xl p-4 border border-white/5">
                    <h4 className="text-sm font-bold text-white mb-4">Relationship Types</h4>
                    <ResponsiveContainer width="100%" height={150}>
                        <PieChart>
                            <Pie
                                data={analytics.pieData}
                                cx="50%"
                                cy="50%"
                                innerRadius={40}
                                outerRadius={60}
                                paddingAngle={2}
                                dataKey="value"
                            >
                                {analytics.pieData.map((_, index) => (
                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                ))}
                            </Pie>
                            <Tooltip
                                contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px' }}
                                labelStyle={{ color: '#f1f5f9' }}
                            />
                        </PieChart>
                    </ResponsiveContainer>
                    <div className="flex flex-wrap gap-2 mt-2">
                        {analytics.pieData.slice(0, 4).map((item, i) => (
                            <span key={item.name} className="flex items-center gap-1 text-xs text-slate-400">
                                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[i] }} />
                                {item.name}
                            </span>
                        ))}
                    </div>
                </div>

                {/* Sentiment Trend */}
                <div className="bg-slate-800/50 rounded-xl p-4 border border-white/5">
                    <h4 className="text-sm font-bold text-white mb-4">Sentiment Trend</h4>
                    <ResponsiveContainer width="100%" height={150}>
                        <LineChart data={analytics.weeklyAvgSentiment}>
                            <XAxis dataKey="week" tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} />
                            <YAxis tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} domain={[-100, 100]} />
                            <Tooltip
                                contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '8px' }}
                                labelStyle={{ color: '#f1f5f9' }}
                            />
                            <Line
                                type="monotone"
                                dataKey="avgSentiment"
                                stroke="#22c55e"
                                strokeWidth={2}
                                dot={{ fill: '#22c55e', strokeWidth: 0 }}
                            />
                        </LineChart>
                    </ResponsiveContainer>
                </div>

                {/* Risk Distribution */}
                <div className="bg-slate-800/50 rounded-xl p-4 border border-white/5">
                    <h4 className="text-sm font-bold text-white mb-4">Risk Distribution</h4>
                    <div className="space-y-3">
                        {Object.entries(analytics.riskLevels).map(([level, count]) => {
                            const total = Object.values(analytics.riskLevels).reduce((a, b) => a + b, 0);
                            const percentage = total > 0 ? (count / total) * 100 : 0;
                            const colors: Record<string, string> = {
                                low: 'bg-green-500',
                                medium: 'bg-yellow-500',
                                high: 'bg-orange-500',
                                critical: 'bg-red-500',
                            };
                            return (
                                <div key={level}>
                                    <div className="flex items-center justify-between text-xs mb-1">
                                        <span className="text-slate-400 capitalize">{level}</span>
                                        <span className="text-white font-medium">{count} ({percentage.toFixed(0)}%)</span>
                                    </div>
                                    <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
                                        <motion.div
                                            initial={{ width: 0 }}
                                            animate={{ width: `${percentage}%` }}
                                            transition={{ duration: 0.8 }}
                                            className={`h-full rounded-full ${colors[level]}`}
                                        />
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default UsageAnalytics;
