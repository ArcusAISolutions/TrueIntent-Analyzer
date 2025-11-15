import React from 'react';

interface TextInputAreaProps {
  value: string;
  onChange: (event: React.ChangeEvent<HTMLTextAreaElement>) => void;
  onClear: () => void;
  placeholder: string;
}

const TextInputArea: React.FC<TextInputAreaProps> = ({ value, onChange, onClear, placeholder }) => {
  const charCount = value.trim().length;

  return (
    <div>
      <label htmlFor="conversationText" className="block text-sm font-medium text-slate-300 mb-2">
        2. Paste the conversation text
      </label>
      <div className="relative">
        <textarea
          id="conversationText"
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          rows={12}
          className="w-full bg-slate-700/50 border border-slate-600 text-slate-200 rounded-lg p-4 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors resize-y"
        />
        {value.length > 0 && (
          <button 
            onClick={onClear} 
            className="absolute top-3 right-3 text-slate-400 hover:text-white transition-colors"
            aria-label="Clear text"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
            </svg>
          </button>
        )}
        <div className={`absolute bottom-3 left-3 text-xs ${charCount < 50 ? 'text-yellow-400' : 'text-slate-400'}`}>
          {charCount} / 50 min chars
        </div>
      </div>
    </div>
  );
};

export default TextInputArea;