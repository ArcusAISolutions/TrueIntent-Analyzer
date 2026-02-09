import React from 'react';
import { AnalysisResultData } from '../types';

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

const normalizeSentiment = (score: number) => clamp(((score + 1) / 2) * 100, 0, 100);

const normalizeCreditScore = (score?: number) => {
  if (typeof score !== 'number') return null;
  return clamp(((score - 300) / 550) * 100, 0, 100);
};

const average = (values: number[]) =>
  values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : null;

const AnalyticsDashboard: React.FC<{ data: AnalysisResultData }> = ({ data }) => {
  const sentimentIndex = normalizeSentiment(data.sentiment_score);
  const creditIndex = normalizeCreditScore(data.relationship_credit_score);
  const triadAvg = data.dark_triad
    ? average([data.dark_triad.machiavellianism, data.dark_triad.narcissism, data.dark_triad.psychopathy])
    : null;
  const deceptionScore = data.veritas_lens?.deception_score ?? null;
  const breakupScore = data.breakup_probability?.score ?? null;
  const resilienceScore = data.user_profile?.resilience_score ?? null;
  const cognitiveRisk = data.cognitive_governor?.risk_score ?? null;

  const riskCompositeRaw = average(
    [triadAvg, deceptionScore, breakupScore, cognitiveRisk].filter((value): value is number => typeof value === 'number')
  );
  const riskComposite = riskCompositeRaw !== null ? clamp(riskCompositeRaw, 0, 100) : null;

  const insightIndexRaw = average(
    [sentimentIndex, creditIndex ?? sentimentIndex, resilienceScore ?? sentimentIndex].filter(
      (value): value is number => typeof value === 'number'
    )
  );
  const insightIndex = insightIndexRaw !== null ? clamp(insightIndexRaw, 0, 100) : null;

  const stats = [
    { label: 'Sentiment Index', value: sentimentIndex, suffix: '' },
    { label: 'Risk Composite', value: riskComposite, suffix: '' },
    { label: 'Deception Score', value: deceptionScore, suffix: '%' },
    { label: 'Breakup Probability', value: breakupScore, suffix: '%' },
    { label: 'Resilience Score', value: resilienceScore, suffix: '%' },
    { label: 'Relationship Credit', value: creditIndex, suffix: '' },
  ];

  return (
    <div className="glass-panel rounded-2xl p-6 md:p-8 border border-slate-700/40">
      <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-700/50">
        <h3 className="text-xl font-bold text-white flex items-center gap-3">
          <span className="p-2 bg-cyan-500/20 rounded-lg text-cyan-300">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 3v18h18M7.5 15.75v-6m4.5 6v-9m4.5 9V6" />
            </svg>
          </span>
          Operational Metrics
        </h3>
        <div className="text-xs font-mono text-cyan-300 bg-cyan-500/10 border border-cyan-500/30 px-2 py-1 rounded-full">
          ANALYTICS CORE
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="bg-slate-900/70 border border-slate-700/60 rounded-xl p-5 space-y-4">
          <p className="text-xs uppercase tracking-widest text-cyan-200">Insight Index</p>
          <div className="text-4xl font-bold text-white">
            {insightIndex !== null ? insightIndex.toFixed(0) : 'N/A'}
          </div>
          <p className="text-sm text-slate-400">
            Composite of sentiment, relational stability, and resilience indicators.
          </p>
        </div>
        <div className="bg-slate-900/70 border border-slate-700/60 rounded-xl p-5 space-y-4">
          <p className="text-xs uppercase tracking-widest text-rose-200">Threat Index</p>
          <div className="text-4xl font-bold text-white">
            {riskComposite !== null ? riskComposite.toFixed(0) : 'N/A'}
          </div>
          <p className="text-sm text-slate-400">
            Aggregate risk from deception, breakup probability, and triad markers.
          </p>
        </div>
        <div className="bg-slate-900/70 border border-slate-700/60 rounded-xl p-5 space-y-4">
          <p className="text-xs uppercase tracking-widest text-emerald-200">Stability Index</p>
          <div className="text-4xl font-bold text-white">
            {creditIndex !== null ? creditIndex.toFixed(0) : 'N/A'}
          </div>
          <p className="text-sm text-slate-400">
            Normalized from relationship credit scoring and stability metrics.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 mt-6">
        {stats.map((stat) => (
          <div key={stat.label} className="bg-slate-900/50 border border-slate-700/50 rounded-lg p-4">
            <p className="text-xs uppercase tracking-widest text-slate-400">{stat.label}</p>
            <div className="text-2xl font-semibold text-white mt-2">
              {stat.value !== null ? `${stat.value.toFixed(0)}${stat.suffix}` : 'N/A'}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AnalyticsDashboard;
