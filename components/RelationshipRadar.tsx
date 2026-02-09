import React from 'react';
import { ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, Tooltip } from 'recharts';
import { ScaleMetric } from '../types';

interface RelationshipRadarProps {
    metrics: ScaleMetric[];
}

const RelationshipRadar: React.FC<RelationshipRadarProps> = ({ metrics }) => {
    if (!metrics || metrics.length === 0) return null;

    return (
        <div className="bg-slate-800/50 rounded-xl p-6 border border-slate-700 shadow-lg">
            <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                <span className="text-2xl">📡</span> Relationship Radar
            </h3>
            <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                    <RadarChart cx="50%" cy="50%" outerRadius="80%" data={metrics}>
                        <PolarGrid stroke="#475569" />
                        <PolarAngleAxis dataKey="metric" tick={{ fill: '#94a3b8', fontSize: 12 }} />
                        <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                        <Radar
                            name="Relationship Health"
                            dataKey="score"
                            stroke="#818cf8"
                            strokeWidth={3}
                            fill="#6366f1"
                            fillOpacity={0.5}
                        />
                        <Tooltip
                            contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', color: '#f1f5f9' }}
                            itemStyle={{ color: '#818cf8' }}
                        />
                    </RadarChart>
                </ResponsiveContainer>
            </div>
            <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
                {metrics.map((m) => (
                    <div key={m.metric} className="flex justify-between items-center text-slate-300">
                        <span>{m.metric}:</span>
                        <span className={`font-bold ${m.score > 70 ? 'text-green-400' : m.score < 40 ? 'text-red-400' : 'text-yellow-400'}`}>
                            {m.score}/100
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default RelationshipRadar;
