import React from 'react';
import { RelationshipType } from '../types';

interface RelationshipSelectorProps {
  value: RelationshipType | '';
  onChange: (event: React.ChangeEvent<HTMLSelectElement>) => void;
  options: { value: RelationshipType; label: string }[];
}

const RelationshipSelector: React.FC<RelationshipSelectorProps> = ({ value, onChange, options }) => {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor="relationshipType" className="text-sm font-bold text-slate-200 ml-1 uppercase tracking-wide">
        Relationship Context
      </label>
      <div className="relative group">
        <select
          id="relationshipType"
          value={value}
          onChange={onChange}
          className="w-full appearance-none glass-button text-slate-100 text-base font-medium rounded-xl p-4 pr-10 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-400/50 transition-all cursor-pointer"
        >
          <option value="" disabled className="bg-slate-900">Select Relationship Type...</option>
          {options.map((option) => (
            <option key={option.value} value={option.value} className="bg-slate-900 text-slate-100 py-3">
              {option.label}
            </option>
          ))}
        </select>
        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-indigo-400 group-hover:text-indigo-300 transition-colors">
          <svg className="fill-current h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
            <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
          </svg>
        </div>
      </div>
    </div>
  );
};

export default RelationshipSelector;
