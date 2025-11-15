import React, { useState, useCallback } from 'react';
import { RelationshipType, AnalysisResultData, AnalysisSession } from './types';
import { RELATIONSHIP_OPTIONS } from './constants';
import { analyzeIntentions } from './services/geminiService';
import Header from './components/Header';
import RelationshipSelector from './components/RelationshipSelector';
import TextInputArea from './components/TextInputArea';
import AnalysisResult from './components/AnalysisResult';
import AnalysisHistory from './components/AnalysisHistory';
import Loader from './components/Loader';
import Disclaimer from './components/Disclaimer';

const App: React.FC = () => {
  const [relationshipType, setRelationshipType] = useState<RelationshipType | ''>('');
  const [conversationText, setConversationText] = useState<string>('');
  const [analysisSessions, setAnalysisSessions] = useState<AnalysisSession[]>([]);
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleAnalyze = useCallback(async () => {
    if (!relationshipType) {
      setError('Please select a relationship type.');
      return;
    }
    // Added more robust validation to ensure the type is a valid enum member
    const validRelationshipTypes = Object.values(RelationshipType);
    if (!validRelationshipTypes.includes(relationshipType)) {
        setError('An invalid relationship type was provided. Please select a valid option from the dropdown.');
        return;
    }
    if (conversationText.trim().length < 50) {
      setError('Please paste a conversation of at least 50 characters.');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const result = await analyzeIntentions(conversationText, relationshipType);
      const newSession: AnalysisSession = {
        id: Date.now().toString(),
        relationshipType,
        conversationText,
        analysisResult: result,
        timestamp: new Date(),
      };
      
      setAnalysisSessions(prevSessions => [newSession, ...prevSessions]);
      setSelectedSessionId(newSession.id);
      
      // Clear inputs for next analysis
      setConversationText('');
      setRelationshipType('');

    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('An unknown error occurred. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  }, [conversationText, relationshipType]);

  const handleDeleteSession = (sessionId: string) => {
    setAnalysisSessions(prev => prev.filter(s => s.id !== sessionId));
    if (selectedSessionId === sessionId) {
      setSelectedSessionId(null);
    }
  };
  
  const isButtonDisabled = !relationshipType || conversationText.trim().length < 50 || isLoading;

  const selectedSession = analysisSessions.find(s => s.id === selectedSessionId);

  return (
    <div className="min-h-screen bg-slate-900 font-sans">
      <Header />
      <main className="container mx-auto px-4 py-8 md:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
          {/* Input Column */}
          <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl shadow-2xl shadow-slate-950/50 p-6 md:p-8 border border-slate-700 self-start">
            <div className="grid grid-cols-1 gap-6">
              <RelationshipSelector
                value={relationshipType}
                onChange={(e) => setRelationshipType(e.target.value as RelationshipType)}
                options={RELATIONSHIP_OPTIONS}
              />
              <TextInputArea
                value={conversationText}
                onChange={(e) => setConversationText(e.target.value)}
                onClear={() => setConversationText('')}
                placeholder="Paste the full conversation here... (e.g., text messages, social media DMs)"
              />
              <button
                onClick={handleAnalyze}
                disabled={isButtonDisabled}
                className={`w-full flex justify-center items-center gap-2 font-bold py-3 px-4 rounded-lg text-white transition-all duration-300 ${
                  isButtonDisabled
                    ? 'bg-indigo-900/50 cursor-not-allowed text-slate-400'
                    : 'bg-indigo-600 hover:bg-indigo-500 shadow-lg shadow-indigo-600/30'
                }`}
              >
                {isLoading ? (
                  <>
                    <Loader />
                    Analyzing...
                  </>
                ) : (
                  'Analyze Intentions'
                )}
              </button>
            </div>
            {error && <p className="mt-4 text-center text-red-400 bg-red-900/50 p-3 rounded-lg">{error}</p>}
          </div>

          {/* Output/History Column */}
          <div className="space-y-8">
            <AnalysisHistory 
              sessions={analysisSessions}
              selectedSessionId={selectedSessionId}
              onSelect={setSelectedSessionId}
              onDelete={handleDeleteSession}
            />
            {selectedSession ? (
              <AnalysisResult data={selectedSession.analysisResult} />
            ) : (
              !isLoading && <Disclaimer />
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;