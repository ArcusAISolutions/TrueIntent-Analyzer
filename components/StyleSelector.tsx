import React from 'react';
import { AnalysisStyle } from '../types';

interface StyleSelectorProps {
    value: AnalysisStyle;
    onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
    options: typeof AnalysisStyle;
}

const StyleSelector: React.FC<StyleSelectorProps> = ({ value, onChange, options }) => {

    // Group options by category for better UI
    const groupedOptions = React.useMemo(() => {
        const groups: Record<string, AnalysisStyle[]> = {
            'Core Modes': [],
            'Industry Pros': [],
            'Medical': [],
            'Legal/Gov': [],
            'Tech': [],
            'Finance': [],
            'Real Estate': [],
            'Industrial': [],
            'Creative': [],
            'Service': [],
            'Education': [],
            'Education': [],
            'Sports/Misc': [],
            'Influence & Dark Arts': [],
            'The Psyche Suite': [],
            'Nuance & Subtext': []
        };

        Object.values(options).forEach(option => {
            const opt = option as string;
            // Classify based on string content or explicit lists (simplified logic here)
            if (opt.includes('Medical') || opt.includes('Nurse') || opt.includes('Pharmacist') || opt.includes('Dentist') || opt.includes('Psychiatrist')) groups['Medical'].push(option);
            else if (opt.includes('Lawyer') || opt.includes('Litigator') || opt.includes('Judge') || opt.includes('Diplomat') || opt.includes('Intelligence') || opt.includes('Liability')) groups['Legal/Gov'].push(option);
            else if (opt.includes('Software') || opt.includes('Cyber') || opt.includes('AI Researcher') || opt.includes('Data') || opt.includes('Product Manager')) groups['Tech'].push(option);
            else if (opt.includes('Banker') || opt.includes('Trader') || opt.includes('Insurance') || opt.includes('Auditor') || opt.includes('Tax') || opt.includes('VC')) groups['Finance'].push(option);
            else if (opt.includes('Real Estate') || opt.includes('Property') || opt.includes('Broker') || opt.includes('Architect') || opt.includes('Interior')) groups['Real Estate'].push(option);
            else if (opt.includes('Civil Engineer') || opt.includes('Construction') || opt.includes('Manufacturing') || opt.includes('Logistics') || opt.includes('Energy')) groups['Industrial'].push(option);
            else if (opt.includes('Film') || opt.includes('Music') || opt.includes('Copywriter') || opt.includes('Fashion') || opt.includes('Curator')) groups['Creative'].push(option);
            else if (opt.includes('Hotel') || opt.includes('Restaurateur') || opt.includes('Chef') || opt.includes('Event') || opt.includes('Travel')) groups['Service'].push(option);
            else if (opt.includes('Professor') || opt.includes('Academic') || opt.includes('Principal') || opt.includes('Admissions') || opt.includes('Guidance')) groups['Education'].push(option);
            else if (opt.includes('Sports') || opt.includes('Coach') || opt.includes('Pilot') || opt.includes('Military') || opt.includes('Investigator')) groups['Sports/Misc'].push(option);
            else if (opt.includes('Compliance') || opt.includes('Crisis') || opt.includes('Sales') || opt.includes('Executive') || opt.includes('Political')) groups['Industry Pros'].push(option);
            else if (opt.includes('Persuader') || opt.includes('Hypnotic')) groups['Influence & Dark Arts'].push(option);
            else if (opt.includes('Shadow') || opt.includes('Cult') || opt.includes('Memetic') || opt.includes('Reality') || opt.includes('Machiavellian')) groups['The Psyche Suite'].push(option);
            else if (opt.includes('Micro-Aggression') || opt.includes('Passive-Aggressive') || opt.includes('Power') || opt.includes('Sarcasm')) groups['Nuance & Subtext'].push(option);
            else groups['Core Modes'].push(option);
        });

        return groups;
    }, [options]);

    return (
        <div className="flex flex-col gap-2">
            <label htmlFor="style-select" className="text-sm font-bold text-slate-200 ml-1 uppercase tracking-wide">
                Analysis Mode
            </label>
            <div className="relative group">
                <select
                    id="style-select"
                    value={value}
                    onChange={onChange}
                    className="w-full appearance-none glass-button text-slate-100 text-base font-medium rounded-xl p-4 pr-10 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-400/50 transition-all cursor-pointer"
                >
                    {Object.entries(groupedOptions).map(([category, opts]) => (
                        opts.length > 0 && (
                            <optgroup key={category} label={category} className="bg-slate-900 text-slate-400 font-bold">
                                {opts.map(option => (
                                    <option key={option} value={option} className="bg-slate-900 text-slate-100 py-3 pl-4">
                                        {option}
                                    </option>
                                ))}
                            </optgroup>
                        )
                    ))}
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-indigo-400 group-hover:text-indigo-300 transition-colors">
                    <svg className="fill-current h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                        <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
                    </svg>
                </div>
            </div>
            <p className="text-xs text-slate-400 ml-1 font-medium truncate">
                {/* Dynamically show description based on selected value (simplified for bulk) */}
                {value.split('/')[0]} Mode Active
            </p>
        </div>
    );
};

export default StyleSelector;
