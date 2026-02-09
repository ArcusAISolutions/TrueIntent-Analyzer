import React, { useState, useCallback, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { RelationshipType, AnalysisResultData, AnalysisSession, AnalysisStyle, Client } from './types';
import { RELATIONSHIP_OPTIONS } from './constants';
import { analyzeIntentions } from './services/geminiService';
import { vectorService } from './services/vectorService';
import Header from './components/Header';
import RelationshipSelector from './components/RelationshipSelector';
import StyleSelector from './components/StyleSelector';
import TextInputArea from './components/TextInputArea';
import AnalysisResult from './components/AnalysisResult';
import AnalysisHistory from './components/AnalysisHistory';
import Loader from './components/Loader';
import Disclaimer from './components/Disclaimer';
import IntegrationGrid from './components/IntegrationGrid';
import FileUploadArea from './components/FileUploadArea';

import { BiometricScanner } from './components/BiometricScanner';
import PanicButton from './components/PanicButton';
import CommandPalette, { useKeyboardShortcuts } from './components/CommandPalette';
import QuickStatsBanner from './components/QuickStatsBanner';
import { ToastProvider } from './components/ToastProvider';
import AnalysisProgress from './components/AnalysisProgress';
import BusinessDashboard from './components/BusinessDashboard';
import { logAudit } from './components/AuditLog';

const App: React.FC = () => {
  const [relationshipType, setRelationshipType] = useState<RelationshipType | ''>('');
  const [conversationText, setConversationText] = useState<string>('');
  const [analysisStyle, setAnalysisStyle] = useState<AnalysisStyle>(AnalysisStyle.OBJECTIVE);
  const [analysisSessions, setAnalysisSessions] = useState<AnalysisSession[]>([]);
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [inputTab, setInputTab] = useState<'direct' | 'social' | 'file'>('direct');
  const [imageData, setImageData] = useState<string | null>(null);
  const [imageName, setImageName] = useState<string | null>(null);
  const [currentView, setCurrentView] = useState<'analysis' | 'business'>('analysis');

  /* Operation: Ghost Protocol (Burner Mode) */
  const [isBurnerMode, setIsBurnerMode] = useState<boolean>(false);

  /* Command Palette */
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState<boolean>(false);

  /* Client Management State */
  const [clients, setClients] = useState<Client[]>([]);

  // Load clients from localStorage
  useEffect(() => {
    const savedClients = localStorage.getItem('trueintent_clients');
    if (savedClients) {
      try {
        setClients(JSON.parse(savedClients));
      } catch (e) {
        console.error('Failed to parse clients', e);
      }
    }
  }, []);

  // Save clients to localStorage
  useEffect(() => {
    localStorage.setItem('trueintent_clients', JSON.stringify(clients));
  }, [clients]);

  const handleAddClient = (client: Client) => {
    setClients(prev => [...prev, client]);
  };

  const handleDeleteClient = (id: string) => {
    setClients(prev => prev.filter(c => c.id !== id));
  };

  const handleAssignSession = (clientId: string, sessionId: string) => {
    setClients(prev => prev.map(c =>
      c.id === clientId
        ? { ...c, sessionIds: [...new Set([...c.sessionIds, sessionId])] }
        : c
    ));
  };

  // Load history from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('analysisSessions');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Convert string timestamps back to Date objects
        const hydrated = parsed.map((s: AnalysisSession) => ({
          ...s,
          timestamp: new Date(s.timestamp)
        }));
        setAnalysisSessions(hydrated);
      } catch (e) {
        console.error('Failed to parse history', e);
      }
    }
  }, []);

  const handleCommand = (commandId: string) => {
    switch (commandId) {
      case 'analyze':
        if (!isButtonDisabled) handleAnalyze();
        break;
      case 'clear':
        setConversationText('');
        break;
      case 'ghost':
        setIsBurnerMode(prev => !prev);
        break;
      case 'help':
        // logic for help modal if exists
        break;
      case 'business':
        setCurrentView('business');
        logAudit('session_viewed', 'Switched to Business Dashboard');
        break;
      case 'analysis':
        setCurrentView('analysis');
        logAudit('session_viewed', 'Switched to Analysis View');
        break;
    }
  };

  const handleAnalyze = useCallback(async () => {
    if (!conversationText.trim() && !imageData) return;

    setIsLoading(true);
    setError(null);

    // Mock progress delay for the "AnalysisProgress" effect
    const minTimePromise = new Promise(resolve => setTimeout(resolve, 3000));

    try {
      const result = await analyzeIntentions(
        conversationText,
        relationshipType || 'Unknown',
        analysisStyle,
        imageData || undefined
      );

      // Save session
      await minTimePromise; // Wait for minimum animation time

      if (isBurnerMode) {
        const ghostSession: AnalysisSession = {
          id: 'GHOST-' + Date.now(),
          relationshipType,
          conversationText,
          analysisResult: result,
          timestamp: new Date(),
        };
        setAnalysisSessions([ghostSession]); // Clears history from view!
        setSelectedSessionId(ghostSession.id);
      } else {
        const newSession: AnalysisSession = {
          id: Date.now().toString(),
          relationshipType,
          conversationText,
          analysisResult: result,
          timestamp: new Date(),
        };

        // Add to history
        setAnalysisSessions(prev => [newSession, ...prev]);
        setSelectedSessionId(newSession.id);

        // Vectorize and store (mock for now, or real if connected)
        try {
          // vectorService.addSession(newSession); 
        } catch (err) {
          console.warn("Vector store failed", err);
        }
      }

      // Log analysis to audit
      logAudit('analysis_run', `Analysis completed for ${relationshipType}`, {
        style: analysisStyle,
        burnerMode: isBurnerMode,
        sentiment: result.sentiment_score,
      });

      setConversationText('');
      setImageData(null);
      setImageName(null);
      setRelationshipType('');
      setAnalysisStyle(AnalysisStyle.OBJECTIVE);

    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('An unknown error occurred. Please try again.');
      }
    } finally {
      setIsLoading(false);
    }
  }, [conversationText, relationshipType, analysisStyle, isBurnerMode, imageData]);

  // Modify saving logic to ignore Ghost sessions
  useEffect(() => {
    const sessionsToSave = analysisSessions.filter(s => !s.id.startsWith('GHOST'));
    localStorage.setItem('analysisSessions', JSON.stringify(sessionsToSave));
  }, [analysisSessions]);

  const handleDeleteSession = (sessionId: string) => {
    setAnalysisSessions(prev => prev.filter(s => s.id !== sessionId));
    logAudit('session_deleted', `Session ${sessionId} deleted`);
    if (selectedSessionId === sessionId) {
      setSelectedSessionId(null);
    }
  };

  const selectedSession = useMemo(() =>
    analysisSessions.find(s => s.id === selectedSessionId),
    [analysisSessions, selectedSessionId]);

  const isButtonDisabled = (!conversationText.trim() && !imageData) || isLoading || !relationshipType;

  // Keyboard shortcut handlers
  const shortcutHandlers = useMemo(() => ({
    analyze: () => { if (!isButtonDisabled) handleAnalyze(); },
    clear: () => setConversationText(''),
    ghost: () => setIsBurnerMode(prev => !prev),
    palette: () => setIsCommandPaletteOpen(true),
    'style-objective': () => setAnalysisStyle(AnalysisStyle.OBJECTIVE),
    'style-direct': () => setAnalysisStyle(AnalysisStyle.DIRECT),
    'style-empathetic': () => setAnalysisStyle(AnalysisStyle.EMPATHETIC),
    'style-truth': () => setAnalysisStyle(AnalysisStyle.TRUTH_SERUM),
    help: () => setIsCommandPaletteOpen(true),
    business: () => {
      setCurrentView('business');
      logAudit('session_viewed', 'Switched to Business Dashboard');
    },
    analysis: () => {
      setCurrentView('analysis');
      logAudit('session_viewed', 'Switched to Analysis View');
    },
  }), [isButtonDisabled, handleAnalyze]);

  useKeyboardShortcuts(shortcutHandlers);

  const handleToggleView = (view: 'analysis' | 'business') => {
    setCurrentView(view);
    logAudit('session_viewed', `Switched to ${view} view`);
  };

  const handleSocialConnect = (data: string) => {
    setConversationText(data);
    setError(null);
  };

  const handleBiometricCapture = (blob: Blob) => {
    console.log("Captured biometric blob", blob);
    // In a real app, send to backend
    logAudit('analysis_run', 'Biometric scan captured');
  };

  return (
    <ToastProvider>
      <div className="min-h-screen font-sans bg-[#0f172a] text-slate-200 selection:bg-indigo-500/30">
        {/* Dynamic Background */}
        <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
          <div className="absolute inset-0 background-grid" />
          <div className="absolute inset-0 subtle-noise" />
          <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-900/20 rounded-full blur-[120px] animate-float" />
          <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-900/20 rounded-full blur-[120px] animate-float" style={{ animationDelay: '2s' }} />
        </div>

        <Header currentView={currentView} onToggleView={handleToggleView} />

        {/* Command Palette */}
        <CommandPalette
          isOpen={isCommandPaletteOpen}
          onClose={() => setIsCommandPaletteOpen(false)}
          onCommand={handleCommand}
        />

        <main className="relative z-10 container mx-auto px-4 py-8">

          {currentView === 'analysis' ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Input Column */}
              <div className="space-y-8">
                <QuickStatsBanner sessions={analysisSessions} />

                <div className="glass-panel panel-glow rounded-2xl p-6 md:p-8 space-y-6">
                  <div className="flex items-center justify-between">
                    <h2 className="text-xl font-bold text-white flex items-center gap-2">
                      <span className="w-2 h-8 bg-indigo-500 rounded-full"></span>
                      Analysis Configuration
                    </h2>
                    <div className="flex gap-2">
                      <button
                        onClick={() => setInputTab('direct')}
                        className={`px-3 py-1 text-xs font-medium rounded-lg transition-colors ${inputTab === 'direct' ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-400 hover:text-white'}`}
                      >
                        Text
                      </button>
                      <button
                        onClick={() => setInputTab('social')}
                        className={`px-3 py-1 text-xs font-medium rounded-lg transition-colors ${inputTab === 'social' ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-400 hover:text-white'}`}
                      >
                        Social
                      </button>
                      <button
                        onClick={() => setInputTab('file')}
                        className={`px-3 py-1 text-xs font-medium rounded-lg transition-colors ${inputTab === 'file' ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-400 hover:text-white'}`}
                      >
                        File
                      </button>
                    </div>
                  </div>

                  <div className="flex justify-between items-center bg-slate-800/50 p-3 rounded-lg border border-white/5">
                    <button
                      onClick={() => setIsBurnerMode(!isBurnerMode)}
                      className={`flex items-center gap-2 text-xs font-bold px-3 py-1.5 rounded uppercase tracking-wider transition-all w-full justify-center ${isBurnerMode
                        ? 'bg-red-600 text-white animate-pulse shadow-lg shadow-red-600/40'
                        : 'bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white border border-white/5'
                        }`}
                    >
                      {isBurnerMode ? '🔥 Burner Mode Active' : '👻 Enable Ghost Protocol'}
                    </button>
                  </div>

                  <RelationshipSelector
                    value={relationshipType}
                    onChange={(e) => { setRelationshipType(e.target.value as RelationshipType); setAnalysisStyle(AnalysisStyle.OBJECTIVE); }}
                    options={RELATIONSHIP_OPTIONS}
                  // disabled={isLoading} // Removed disabled prop as it might not be supported
                  />

                  <StyleSelector
                    value={analysisStyle}
                    onChange={(e) => setAnalysisStyle(e.target.value as AnalysisStyle)}
                    options={AnalysisStyle}
                  // disabled={isLoading} // Removed disabled prop as it might not be supported
                  />

                  <div className="space-y-4">
                    {inputTab === 'direct' && (
                      <TextInputArea
                        value={conversationText}
                        onChange={(e) => setConversationText(e.target.value)}
                        onClear={() => setConversationText('')}
                        placeholder={"Paste the conversation here. We'll automatically clean up timestamps, names, and noise..."}
                      // disabled={isLoading} // Removed disabled prop
                      />
                    )}

                    {inputTab === 'social' && (
                      <IntegrationGrid onDataFetched={handleSocialConnect} />
                    )}

                    {inputTab === 'file' && (
                      <FileUploadArea
                        imagePreview={imageData}
                        onTextLoaded={(text) => {
                          setConversationText(text);
                          setError(null);
                        }}
                        onImageLoaded={(base64, name) => {
                          setImageData(base64);
                          setImageName(name);
                          setError(null);
                        }}
                        onClearImage={() => {
                          setImageData(null);
                          setImageName(null);
                        }}
                      />
                    )}

                    {inputTab !== 'social' && (
                      <motion.button
                        whileHover={{ scale: 1.02, boxShadow: "0 0 20px rgba(99, 102, 241, 0.5)" }}
                        whileTap={{ scale: 0.98 }}
                        onClick={handleAnalyze}
                        disabled={isButtonDisabled}
                        className={`w-full py-4 px-6 rounded-xl font-bold text-lg tracking-wide transition-all duration-300 ${isButtonDisabled
                          ? 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'
                          : 'bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-600 bg-size-200 animate-gradient text-white shadow-xl shadow-indigo-900/20 border border-white/10'
                          }`}
                      >
                        {isLoading ? (
                          <span className="flex items-center justify-center gap-3">
                            <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            NEURAL PROCESSING INITIATED...
                          </span>
                        ) : (
                          <span className="flex items-center justify-center gap-2">
                            INITIATE ANALYSIS SEQUENCE
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                            </svg>
                          </span>
                        )}
                      </motion.button>
                    )}
                  </div>

                  {error && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="p-4 bg-red-900/30 border border-red-500/50 rounded-xl text-red-200 text-sm flex items-start gap-3"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5 flex-shrink-0 text-red-400">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
                      </svg>
                      {error}
                    </motion.div>
                  )}

                  <div className="pt-4 border-t border-white/5">
                    <BiometricScanner onCapture={handleBiometricCapture} isAnalyzing={isLoading} />
                  </div>
                </div>
              </div>

              {/* Output/History Column */}
              <div className="space-y-8">
                <AnalysisHistory
                  sessions={analysisSessions}
                  selectedSessionId={selectedSessionId}
                  onSelect={setSelectedSessionId}
                  onDelete={handleDeleteSession}
                />

                {/* Analysis Progress Indicator */}
                {isLoading && (
                  <AnalysisProgress isAnalyzing={isLoading} />
                )}

                {selectedSession ? (
                  <AnalysisResult
                    data={selectedSession.analysisResult}
                    session={selectedSession}
                    clients={clients}
                    onAssignSession={handleAssignSession}
                  />
                ) : (
                  !isLoading && <Disclaimer />
                )}
              </div>
            </div>
          ) : (
            <BusinessDashboard
              sessions={analysisSessions}
              onSelectSession={(id) => {
                setSelectedSessionId(id);
                setCurrentView('analysis');
                logAudit('session_viewed', `Navigated to session ${id} from Dashboard`);
              }}
              clients={clients}
              onAddClient={handleAddClient}
              onDeleteClient={handleDeleteClient}
              onAssignSession={handleAssignSession}
            />
          )}
        </main>
        <PanicButton />
      </div>
    </ToastProvider>
  );
};

export default App;