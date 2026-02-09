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
    <div className="flex flex-col gap-2">
      <label htmlFor="conversationText" className="text-sm font-bold text-slate-200 ml-1 uppercase tracking-wide">
        Conversation Log
      </label>
      <div className="relative group">
        <textarea
          id="conversationText"
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          rows={12}
          className="w-full glass-button hover:bg-white/5 focus:bg-slate-900/50 text-slate-100 rounded-xl p-4 focus:ring-2 focus:ring-indigo-500/50 outline-none transition-all resize-y font-mono text-sm leading-relaxed"
        />
        {value.length > 0 && (
          <button
            onClick={onClear}
            className="absolute top-3 right-3 p-1 rounded-full bg-slate-800/80 text-slate-400 hover:text-white hover:bg-slate-700 transition-colors border border-white/10"
            aria-label="Clear text"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
            </svg>
          </button>
        )}
        <div className={`absolute bottom-3 right-3 text-xs font-mono transition-colors ${charCount < 20 ? 'text-orange-400' : 'text-indigo-400'}`}>
          {charCount} chars
        </div>
      </div>
    </div>
  );
};

export default TextInputArea;