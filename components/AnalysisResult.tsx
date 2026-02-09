import React, { useState } from 'react';
import React, { useState } from 'react';
import { AnalysisResultData, Sentiment, AnalysisSession, Client } from '../types';
import { motion, AnimatePresence } from 'framer-motion';
import { logAudit } from './AuditLog';
import RelationshipRadar from './RelationshipRadar';
import ResponseSuggestions from './ResponseSuggestions';
import WargameSimulator from './WargameSimulator';
import TheMirror from './TheMirror';
import PuppetMaster from './PuppetMaster';
import VeritasLens from './VeritasLens';
import CognitiveGovernor from './CognitiveGovernor';
import HiveMind from './HiveMind';
import OmegaIntel from './OmegaIntel';
import DossierExport from './DossierExport';
import EducationalBriefing from './EducationalBriefing';
import AnalyticsDashboard from './AnalyticsDashboard';
import ThreatDashboard from './ThreatDashboard';
import ConversationTimeline from './ConversationTimeline';
import RelationshipHealthScore from './RelationshipHealthScore';
import PatternDetector from './PatternDetector';
import ProfessionalReport from './ProfessionalReport';
import SessionNotes from './SessionNotes';
import InfluenceRadar from './InfluenceRadar';
import PsycheScanner from './PsycheScanner';
import NuancePanel from './NuancePanel';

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
    description: 'The conversation displays a predominantly positive emotional tone.',
  },
  Negative: {
    label: 'Negative',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
        <path strokeLinecap="round" strokeLinejoin="round" d="M15.182 16.5a4.5 4.5 0 0 1-6.364 0M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM9 9.75h.008v.008H9V9.75Zm6 0h.008v.008H15V9.75Z" />
      </svg>
    ),
    colorClasses: 'text-red-400 bg-red-900/50 border-red-700',
    description: 'The conversation shows signs of conflict, tension, or criticism.',
  },
  Neutral: {
    label: 'Neutral',
    icon: (
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
        <path strokeLinecap="round" strokeLinejoin="round" d="M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM9 9.75h.008v.008H9V9.75Zm6 0h.008v.008H15V9.75Zm-3 4.5h.008v.008H12v-.008Z" />
      </svg>
    ),
    colorClasses: 'text-slate-400 bg-slate-700/50 border-slate-600',
    description: 'The conversation maintains a balanced or objective tone.',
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

const AnalysisResult: React.FC<{
  data: AnalysisResultData;
  session?: AnalysisSession;
  clients?: Client[];
  onAssignSession?: (clientId: string, sessionId: string) => void;
}> = ({ data, session, clients, onAssignSession }) => {
  const [isAssigning, setIsAssigning] = useState(false);

  const handleAssign = (clientId: string) => {
    if (session && onAssignSession) {
      onAssignSession(clientId, session.id);
      setIsAssigning(false);
      logAudit('client_action', `Attached session ${session.id} to client ${clientId} from Analysis View`);
    }
  };
  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  };

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="space-y-8 glass-panel panel-glow rounded-2xl p-6 md:p-8"
    >
      <motion.div variants={item}>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-700/50">
          <div className="flex items-center justify-between w-full md:w-auto">
            <h2 className="text-2xl font-bold text-white tracking-tight flex items-center gap-3">
              <span className="p-2 bg-indigo-500/20 rounded-lg text-indigo-400">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" />
                </svg>
              </span>
              Analysis Summary
            </h2>
            <div className="md:hidden px-3 py-1 bg-white/5 rounded-full text-xs font-mono text-slate-400 border border-white/10">
              CONFIDENTIAL
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden md:block px-3 py-1 bg-white/5 rounded-full text-xs font-mono text-slate-400 border border-white/10">
              CONFIDENTIAL
            </div>
            {session && onAssignSession && clients && (
              <div className="relative">
                <button
                  onClick={() => setIsAssigning(!isAssigning)}
                  className="px-3 py-1 bg-blue-600/20 hover:bg-blue-600/30 text-blue-400 text-xs font-medium rounded-full border border-blue-500/30 transition-colors flex items-center gap-2"
                >
                  <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
                  </svg>
                  Save to Client
                </button>

                <AnimatePresence>
                  {isAssigning && (
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      className="absolute right-0 top-full mt-2 w-64 bg-slate-800 rounded-xl shadow-xl border border-white/10 z-50 overflow-hidden"
                    >
                      <div className="p-3 border-b border-white/5">
                        <h4 className="text-xs font-bold text-slate-400 uppercase">Select Client</h4>
                      </div>
                      <div className="max-h-48 overflow-y-auto">
                        {clients.length > 0 ? (
                          clients.map(client => (
                            <button
                              key={client.id}
                              onClick={() => handleAssign(client.id)}
                              className="w-full text-left px-4 py-2 text-sm text-slate-300 hover:bg-white/5 hover:text-white transition-colors"
                            >
                              {client.name}
                            </button>
                          ))
                        ) : (
                          <div className="p-4 text-center text-xs text-slate-500">
                            No clients found. Add one in the Business Dashboard.
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}
            <div className="hidden md:block px-3 py-1 bg-white/5 rounded-full text-xs font-mono text-slate-400 border border-white/10">
              CONFIDENTIAL
            </div>
            {session && <ProfessionalReport session={session} />}
          </div>
        </div>
        <div className="space-y-4">
          <SentimentIndicator sentiment={data.sentiment} score={data.sentiment_score} />
          <div className="bg-slate-900/40 p-5 rounded-xl border border-white/5">
            <p className="text-slate-200 leading-relaxed text-lg">{data.summary}</p>
          </div>
        </div>
      </motion.div>

      <motion.div variants={item}>
        <AnalyticsDashboard data={data} />
      </motion.div>

      {/* Threat Assessment Dashboard */}
      <motion.div variants={item}>
        <ThreatDashboard data={data} />
      </motion.div>

      {/* Relationship Health Score */}
      <motion.div variants={item}>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <RelationshipHealthScore data={data} />
          <ConversationTimeline data={data} />
        </div>
      </motion.div>

      {/* Pattern Detection */}
      <motion.div variants={item}>
        <PatternDetector data={data} />
      </motion.div>

      {/* Directive 1: The Mirror (Self-Analysis) */}
      {data.user_profile && (
        <motion.div variants={item}>
          <TheMirror data={data.user_profile} />
        </motion.div>
      )}

      {/* Radar Chart */}
      <motion.div variants={item}>
        <RelationshipRadar metrics={data.radar_metrics} />
      </motion.div>

      {/* New: Influence & Dark Arts Radar */}
      <motion.div variants={item}>
        {data.influence_metrics && <InfluenceRadar metrics={data.influence_metrics} />}
      </motion.div>

      {/* New: The Psyche Scanner (Bizarre & Deep) */}
      <motion.div variants={item}>
        {data.psyche_analysis && (
          <PsycheScanner
            mechanisms={data.psyche_analysis.mechanisms}
            shadowArchetype={data.psyche_analysis.shadow_archetype}
            cultRisk={data.psyche_analysis.cult_risk_score}
            realityIntegrity={data.psyche_analysis.reality_integrity}
          />
        )}
      </motion.div>

      {/* New: Nuance & Subtext Decoder */}
      <motion.div variants={item}>
        {data.nuance_metrics && <NuancePanel metrics={data.nuance_metrics} />}
      </motion.div>

      {/* Gottman Deep-Scan */}
      <motion.div variants={item} className="bg-slate-900/50 rounded-xl p-5 border border-slate-700">
        <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
          🧠 Psychological Deep-Scan
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {data.psychological_profile && data.psychological_profile.filter(p => p.present).length === 0 && (
            <div className="text-green-400 italic text-sm col-span-full">No high-risk psychological markers detected.</div>
          )}
          {data.psychological_profile && data.psychological_profile.map((profile, idx) => (
            profile.present && (
              <div key={idx} className={`rounded-lg p-3 border ${profile.tag === 'Contempt' || profile.tag === 'Gaslighting' ? 'bg-red-900/20 border-red-500/50' :
                profile.tag === 'Stable' ? 'bg-green-900/20 border-green-500/50' : 'bg-orange-900/20 border-orange-500/50'
                }`}>
                <div className="flex justify-between items-center mb-1">
                  <span className={`text-sm font-bold ${profile.tag === 'Contempt' || profile.tag === 'Gaslighting' ? 'text-red-400' : 'text-orange-300'
                    }`}>{profile.tag}</span>
                  <span className="text-xs font-mono text-slate-500">{profile.score}%</span>
                </div>
                <p className="text-xs text-slate-400 italic">"{profile.example}"</p>
              </div>
            )
          ))}
        </div>

        {/* Biometric Profile (Optional) */}
        {data.biometric_profile && (
          <div className="mt-5 pt-4 border-t border-slate-700/50">
            <h4 className="text-xs font-bold text-red-400 uppercase tracking-widest mb-3 flex items-center gap-2">
              👁️ Biometric Truth Lens
            </h4>
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-slate-800 p-3 rounded">
                <div className="text-xs text-slate-500">Pulse/Stress</div>
                <div className="font-mono text-indigo-300">{data.biometric_profile.pulse_estimate}</div>
              </div>
              <div className="bg-slate-800 p-3 rounded">
                <div className="text-xs text-slate-500">Deception Prob.</div>
                <div className={`font-mono font-bold ${data.biometric_profile.deception_probability > 50 ? 'text-red-500' : 'text-green-400'}`}>
                  {data.biometric_profile.deception_probability}%
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Operation Deep Mind & Oracle */}
        {(data.dark_triad || data.relationship_credit_score) && (
          <div className="mt-5 pt-4 border-t border-slate-700/50 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Dark Triad */}
              {data.dark_triad && (
                <div>
                  <h4 className="text-xs font-bold text-purple-400 uppercase tracking-widest mb-3">⚠️ Dark Triad Detector</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs text-slate-400">
                      <span>Machiavellianism</span>
                      <span>{data.dark_triad.machiavellianism}</span>
                    </div>
                    <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                      <div className="h-full bg-purple-600" style={{ width: `${data.dark_triad.machiavellianism}%` }} />
                    </div>

                    <div className="flex justify-between text-xs text-slate-400">
                      <span>Narcissism</span>
                      <span>{data.dark_triad.narcissism}</span>
                    </div>
                    <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                      <div className="h-full bg-pink-600" style={{ width: `${data.dark_triad.narcissism}%` }} />
                    </div>

                    <div className="flex justify-between text-xs text-slate-400">
                      <span>Psychopathy</span>
                      <span>{data.dark_triad.psychopathy}</span>
                    </div>
                    <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                      <div className="h-full bg-red-600" style={{ width: `${data.dark_triad.psychopathy}%` }} />
                    </div>
                  </div>
                </div>
              )}

              {/* Relationship Credit Score */}
              {data.relationship_credit_score && (
                <div className="bg-slate-900 rounded-lg p-4 flex flex-col items-center justify-center border border-slate-700">
                  <h4 className="text-xs font-bold text-blue-400 uppercase tracking-widest mb-1">Relationship Credit Score</h4>
                  <div className={`text-4xl font-bold ${data.relationship_credit_score >= 700 ? 'text-green-400' :
                    data.relationship_credit_score >= 600 ? 'text-yellow-400' : 'text-red-500'
                    }`}>
                    {data.relationship_credit_score}
                  </div>
                  <span className="text-xs text-slate-500 mt-1">
                    {data.relationship_credit_score >= 750 ? 'PRIME (Excellent)' :
                      data.relationship_credit_score >= 650 ? 'GOOD (Stable)' :
                        data.relationship_credit_score >= 550 ? 'FAIR (Risky)' : 'SUBPRIME (Toxic)'}
                  </span>
                </div>
              )}
            </div>

            {/* Narcissist Radar */}
            {data.narcissism_phase && data.narcissism_phase !== 'None' && (
              <div className="bg-red-900/20 border border-red-500/50 rounded-lg p-4 flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold text-red-400 uppercase tracking-widest flex items-center gap-2">
                    🚨 Narcissist Radar Detection
                  </h4>
                  <p className="text-slate-300 text-sm mt-1">
                    Current Cycle Phase: <span className="font-bold text-white">{data.narcissism_phase}</span>
                  </p>
                </div>
              </div>
            )}

            {/* Hidden Meaning Decoder */}
            {data.hidden_meaning && (
              <div className="bg-indigo-900/20 border border-indigo-500/30 rounded-lg p-4">
                <h4 className="text-xs font-bold text-indigo-400 uppercase tracking-widest mb-2 flex items-center gap-2">
                  🕵️ Hidden Meaning Decoder
                </h4>
                <div className="flex flex-col md:flex-row gap-4 items-start md:items-center">
                  <div className="flex-1 opacity-50 text-sm italic text-slate-400">
                    "What they said..."
                  </div>
                  <div className="hidden md:block text-slate-600">➔</div>
                  <div className="flex-1">
                    <p className="text-indigo-200 font-medium text-lg">
                      "{data.hidden_meaning}"
                    </p>
                    <p className="text-xs text-indigo-400/70 mt-1 uppercase tracking-wider">Translated Subtext</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </motion.div>

      <motion.div variants={item}>
        <h2 className="text-2xl font-bold text-slate-100 mb-4 border-b-2 border-slate-700 pb-2">Potential Intentions</h2>
        <div className="space-y-4">
          {data.intentions.map((item, index) => (
            <IntentionCard key={index} intention={item} />
          ))}
        </div>
      </motion.div>

      {data.grounding_chunks && data.grounding_chunks.length > 0 && <GroundingSources chunks={data.grounding_chunks} />}

      <motion.div variants={item}>
        <EducationalBriefing data={data} />
      </motion.div>

      {/* Tactical Response Engine */}
      <motion.div variants={item} className="pt-6 border-t border-slate-700">
        <ResponseSuggestions responses={data.suggested_responses} />
      </motion.div>

      {/* Directive 1: The Mirror (Self-Analysis) & Directive 4: Cognitive Governor */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {data.user_profile && (
          <motion.div variants={item} className="md:col-span-2">
            <TheMirror data={data.user_profile} />
          </motion.div>
        )}
        {data.cognitive_governor && (
          <motion.div variants={item}>
            <CognitiveGovernor data={data.cognitive_governor} />
          </motion.div>
        )}
        {data.hive_mind && (
          <motion.div variants={item}>
            <HiveMind data={data.hive_mind} />
          </motion.div>
        )}
      </div>

      {/* Directives 6, 7, 9: Omega Intel */}
      <motion.div variants={item}>
        <OmegaIntel siren={data.siren_song} redline={data.redline} subliminal={data.subliminal_primes} />
      </motion.div>

      {/* Operation Omega: Veritas Lens */}
      {data.veritas_lens && (
        <motion.div variants={item}>
          <VeritasLens data={data.veritas_lens} />
        </motion.div>
      )}

      {/* Operation Omega: Puppet Master */}
      {data.puppet_master && (
        <motion.div variants={item}>
          <PuppetMaster data={data.puppet_master} />
        </motion.div>
      )}

      {/* Operation Oracle: Wargame Simulator */}
      <motion.div variants={item}>
        <WargameSimulator analysisData={data} />
      </motion.div>

      {/* Operation Omega: Directive 8 (The Exorcism) */}
      <motion.div variants={item}>
        <DossierExport data={data} relationshipContext="Analysis Session" />
      </motion.div>

      {/* Session Notes */}
      {session && (
        <motion.div variants={item}>
          <SessionNotes sessionId={session.id} />
        </motion.div>
      )}
    </motion.div>
  );
};

export default AnalysisResult;
