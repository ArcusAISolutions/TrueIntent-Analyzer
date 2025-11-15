
import React from 'react';
import { RelationshipType } from '../types';

interface RelationshipSelectorProps {
  value: RelationshipType | '';
  onChange: (event: React.ChangeEvent<HTMLSelectElement>) => void;
  options: { value: RelationshipType; label: string }[];
}

const RelationshipSelector: React.FC<RelationshipSelectorProps> = ({ value, onChange, options }) => {
  return (
    <div>
      <label htmlFor="relationshipType" className="block text-sm font-medium text-slate-300 mb-2">
        1. What is your relationship with this person?
      </label>
      <select
        id="relationshipType"
        value={value}
        onChange={onChange}
        className="w-full bg-slate-700/50 border border-slate-600 text-slate-200 rounded-lg px-4 py-3 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
      >
        <option value="" disabled>-- Select a relationship --</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
};

export default RelationshipSelector;
