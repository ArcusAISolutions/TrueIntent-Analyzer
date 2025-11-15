
import React from 'react';

const Disclaimer: React.FC = () => {
    return (
        <div className="text-center p-6 bg-slate-800/30 border border-slate-700 rounded-lg">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-12 h-12 mx-auto text-slate-500 mb-4">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z" />
            </svg>
            <h3 className="text-lg font-semibold text-slate-200">AI-Powered Analysis</h3>
            <p className="mt-2 text-sm text-slate-400 max-w-xl mx-auto">
                This tool provides an analysis based on AI language models. The insights generated are for informational purposes only and should not be considered professional psychological or relationship advice. Always use your own judgment and consider direct communication for understanding personal relationships.
            </p>
        </div>
    );
};

export default Disclaimer;
