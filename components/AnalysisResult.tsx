
import React from 'react';
import { AnalysisResultData, Sentiment } from '../types';

// New: Configuration for numerical confidence scores with a more distinct and intuitive color palette.
const confidenceConfig: Record<string, { label: string; styles: string }> = {
  Low: {
    label: 'LOW',
    styles: 'bg-blue-800/50 text-blue-300 border-blue-700',
  },
  Medium: {
    label: 'MEDIUM',
    styles: 'bg-yellow-800/50 text-yellow-300 border-yellow-700',
  },
  High: {
    label: 'HIGH',
    styles: 'bg-green-800/50 text-green-300 border-green-700',
  },
};

const getConfidenceLevel = (score: number): { label: string; styles: string } => {
  if (score <= 33) return confidenceConfig.Low;
  if (score <= 66) return confidenceConfig.Medium;
  return confidenceConfig.High;
};


const sentimentConfig: Record<Sentiment, {
    label: string;
    icon: React.ReactElement;
    colorClasses: string;
    description: string;
}> = {
    Positive: {
        label: 'Positive',
        icon: (
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.182 15.182a4.5 4.5 0 0 1-6.364 0M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM9 9.75h.008v.008H9V9.75Zm6 0h.008v.008H15V9.75Z" />
            </svg>
        ),
        colorClasses: 'text-green-400 bg-green-900/50 border-green-700',
        description: 'The conversation displays a predominantly positive emotional tone, suggesting friendliness, encouragement, or mutual agreement.',
    },
    Negative: {
        label: 'Negative',
        icon: (
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.182 16.5a4.5 4.5 0 0 1-6.364 0M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM9 9.75h.008v.008H9V9.75Zm6 0h.008v.008H15V9.75Z" />
            </svg>
        ),
        colorClasses: 'text-red-400 bg-red-900/50 border-red-700',
        description: 'The conversation shows signs of conflict, tension, criticism, or other negative emotions.',
    },
    Neutral: {
        label: 'Neutral',
        icon: (
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                 <path strokeLinecap="round" strokeLinejoin="round" d="M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM9 9.75h.008v.008H9V9.75Zm6 0h.008v.008H15V9.75Zm-3 4.5h.008v.008H12v-.008Z" />
            </svg>
        ),
        colorClasses: 'text-slate-400 bg-slate-700/50 border-slate-600',
        description: 'The conversation maintains a balanced or objective tone, often informational or transactional in nature.',
    },
};

const SentimentIndicator: React.FC<{ sentiment: Sentiment, score: number }> = ({ sentiment, score }) => {
    const config = sentimentConfig[sentiment] || sentimentConfig.Neutral;
    
    return (
        <div className={`flex items-start gap-4 p-4 rounded-xl border ${config.colorClasses}`}>
            <div className="flex-shrink-0 pt-1">
                {config.icon}
            </div>
            <div>
                <h3 className="font-semibold text-lg text-slate-100">Overall Sentiment: {config.label}</h3>
                <p className="text-sm text-slate-300">Score: {score.toFixed(2)}</p>
                <p className="text-sm text-slate-400 mt-1">{config.description}</p>
            </div>
        </div>
    );
};

const ConfidenceBadge: React.FC<{ score: number }> = ({ score }) => {
  const { label, styles } = getConfidenceLevel(score);
  return (
    <span className={`px-2.5 py-1 text-xs font-semibold rounded-full border whitespace-nowrap ${styles}`}>
      {label} CONFIDENCE ({score}%)
    </span>
  );
};

const IntentionCard: React.FC<{ intention: AnalysisResultData['intentions'][0] }> = ({ intention }) => (
  <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-5 transition-all hover:border-slate-600 hover:bg-slate-800">
    <div className="flex flex-col sm:flex-row justify-between items-start gap-3 mb-3">
      <h3 className="text-lg font-semibold text-indigo-400">{intention.intention}</h3>
      <div className="flex-shrink-0">
        <ConfidenceBadge score={intention.confidence} />
      </div>
    </div>
    <p className="text-slate-300 mb-4">{intention.explanation}</p>
    {intention.supporting_quote && (
      <div className="border-l-4 border-slate-600 pl-4 py-2 bg-slate-800 rounded-r-lg">
        <blockquote className="text-slate-400 italic">"{intention.supporting_quote}"</blockquote>
      </div>
    )}
  </div>
);

const GroundingSources: React.FC<{ chunks: AnalysisResultData['grounding_chunks'] }> = ({ chunks }) => {
  const sources = chunks.filter(chunk => chunk.web && chunk.web.uri);
  if (sources.length === 0) return null;

  return (
    <div className="mt-8">
      <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-3">Sources from Google Search</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
        {sources.map((chunk, index) => (
          chunk.web && (
            <a
              key={index}
              href={chunk.web.uri}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-indigo-400 hover:text-indigo-300 truncate bg-slate-800/50 px-3 py-2 rounded-md hover:bg-slate-800 transition-colors"
            >
              {chunk.web.title || chunk.web.uri}
            </a>
          )
        ))}
      </div>
    </div>
  );
};


const AnalysisResult: React.FC<{ data: AnalysisResultData }> = ({ data }) => {
  return (
    <div className="animate-fade-in space-y-8 bg-slate-800/30 border border-slate-700 rounded-2xl p-6 md:p-8">
      <div>
        <h2 className="text-2xl font-bold text-slate-100 mb-4 border-b-2 border-slate-700 pb-2">Analysis Summary</h2>
        <div className="space-y-4">
            <SentimentIndicator sentiment={data.sentiment} score={data.sentiment_score} />
            <p className="text-slate-300 leading-relaxed pt-2">{data.summary}</p>
        </div>
      </div>

      <div>
        <h2 className="text-2xl font-bold text-slate-100 mb-4 border-b-2 border-slate-700 pb-2">Potential Intentions</h2>
        <div className="space-y-4">
          {data.intentions.map((item, index) => (
            <IntentionCard key={index} intention={item} />
          ))}
        </div>
      </div>
      
      {data.grounding_chunks && data.grounding_chunks.length > 0 && <GroundingSources chunks={data.grounding_chunks} />}
    </div>
  );
};

export default AnalysisResult;
