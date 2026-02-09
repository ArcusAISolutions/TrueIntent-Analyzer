import React, { useMemo } from 'react';
import { AnalysisResultData } from '../types';
import { EDUCATION_MODULES, EducationModule } from '../data/educationModules';

const TAG_TO_MODULE: Record<string, string[]> = {
  Criticism: ['gottman-four-horsemen', 'conflict-deescalation'],
  Contempt: ['gottman-four-horsemen', 'emotional-abuse-spectrum'],
  Defensiveness: ['gottman-four-horsemen', 'conflict-deescalation'],
  Stonewalling: ['gottman-four-horsemen', 'conflict-deescalation'],
  Gaslighting: ['gaslighting', 'emotional-abuse-spectrum'],
  'Love Bombing': ['narcissistic-cycle', 'attachment-styles'],
  Projection: ['cognitive-distortions', 'conflict-deescalation'],
  Triangulation: ['narcissistic-cycle', 'emotional-abuse-spectrum'],
  'Silent Treatment': ['gottman-four-horsemen', 'conflict-deescalation'],
  'Future Faking': ['narcissistic-cycle', 'boundaries-101'],
  Breadcrumbing: ['attachment-styles', 'boundaries-101'],
  Hoovering: ['narcissistic-cycle', 'boundaries-101'],
  Devaluation: ['narcissistic-cycle', 'emotional-abuse-spectrum'],
  Idealization: ['narcissistic-cycle', 'attachment-styles'],
  Discard: ['narcissistic-cycle', 'boundaries-101'],
  'Smear Campaign': ['emotional-abuse-spectrum', 'boundaries-101'],
  'Trauma Bonding': ['emotional-abuse-spectrum', 'attachment-styles'],
  'Cognitive Dissonance': ['cognitive-distortions'],
  'Emotional Abuse': ['emotional-abuse-spectrum'],
  'Verbal Abuse': ['emotional-abuse-spectrum'],
  'Coercive Control': ['emotional-abuse-spectrum', 'boundaries-101'],
  Isolation: ['emotional-abuse-spectrum'],
  'Financial Control': ['emotional-abuse-spectrum'],
  Manipulation: ['gaslighting', 'boundaries-101'],
};

const getRelevantModules = (data: AnalysisResultData): EducationModule[] => {
  const relevantIds = new Set<string>();
  data.psychological_profile?.forEach((metric) => {
    if (metric.present && TAG_TO_MODULE[metric.tag]) {
      TAG_TO_MODULE[metric.tag].forEach((id) => relevantIds.add(id));
    }
  });

  if (data.narcissism_phase && data.narcissism_phase !== 'None') {
    ['narcissistic-cycle', 'boundaries-101'].forEach((id) => relevantIds.add(id));
  }

  if (data.sentiment === 'Negative') {
    relevantIds.add('conflict-deescalation');
  }

  const ordered = EDUCATION_MODULES.filter((module) => relevantIds.has(module.id));
  const fallbacks = EDUCATION_MODULES.filter((module) => !relevantIds.has(module.id));
  return [...ordered, ...fallbacks].slice(0, 6);
};

const EducationalBriefing: React.FC<{ data: AnalysisResultData }> = ({ data }) => {
  const modules = useMemo(() => getRelevantModules(data), [data]);

  return (
    <div className="glass-panel rounded-2xl p-6 md:p-8 border border-slate-700/40">
      <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-700/50">
        <h3 className="text-xl font-bold text-white flex items-center gap-3">
          <span className="p-2 bg-emerald-500/20 rounded-lg text-emerald-300">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.75c-3.866 0-7 2.91-7 6.5 0 3.59 3.134 6.5 7 6.5s7-2.91 7-6.5c0-3.59-3.134-6.5-7-6.5Zm0 0V4.5m0 2.25c2.761 0 5 2.35 5 5.25s-2.239 5.25-5 5.25-5-2.35-5-5.25 2.239-5.25 5-5.25Z" />
            </svg>
          </span>
          Educational Briefing
        </h3>
        <span className="text-xs font-mono text-emerald-300 bg-emerald-500/10 border border-emerald-500/30 px-2 py-1 rounded-full">
          EVIDENCE-BASED
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {modules.map((module) => (
          <div key={module.id} className="bg-slate-900/60 border border-slate-700/60 rounded-xl p-5 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs uppercase tracking-widest text-emerald-300 font-semibold">{module.category}</p>
                <h4 className="text-lg font-semibold text-white">{module.title}</h4>
              </div>
              <span className="text-[10px] text-slate-400 uppercase tracking-wide bg-slate-800/70 px-2 py-1 rounded-full">
                Module
              </span>
            </div>
            <p className="text-sm text-slate-300 leading-relaxed">{module.overview}</p>

            <div>
              <p className="text-xs text-slate-400 uppercase tracking-widest mb-2">Indicators</p>
              <div className="flex flex-wrap gap-2">
                {module.indicators.map((indicator) => (
                  <span key={indicator} className="text-xs text-slate-200 bg-slate-800/70 border border-slate-700/60 px-2 py-1 rounded-full">
                    {indicator}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs text-slate-400 uppercase tracking-widest mb-2">Recommended Actions</p>
              <ul className="text-sm text-slate-300 space-y-1">
                {module.guidance.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="text-emerald-300 mt-1">•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className="text-xs text-slate-400 uppercase tracking-widest mb-2">Avoid</p>
              <ul className="text-sm text-slate-300 space-y-1">
                {module.avoid.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="text-rose-300 mt-1">•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-2 border-t border-slate-700/50">
              <p className="text-xs text-slate-500 uppercase tracking-widest mb-2">References</p>
              <div className="flex flex-col gap-1 text-xs text-slate-400">
                {module.references.map((ref) => (
                  <span key={ref}>{ref}</span>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default EducationalBriefing;
