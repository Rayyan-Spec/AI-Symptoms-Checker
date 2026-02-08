
import React, { useState, useEffect } from 'react';
import { AppState, SymptomRecord, DiagnosisResult, HistoryItem } from './types';
import Header from './components/Header';
import WelcomeScreen from './components/WelcomeScreen';
import SymptomForm from './components/SymptomForm';
import LoadingOverlay from './components/LoadingOverlay';
import ResultsView from './components/ResultsView';
import ChatInterface from './components/ChatInterface';
import FeedbackForm from './components/FeedbackForm';
import HistoryView from './components/HistoryView';
import { analyzeSymptoms } from './services/geminiService';

const HISTORY_KEY = 'healthsentry_history_v1';

const App: React.FC = () => {
  const [currentPage, setCurrentPage] = useState<AppState>(AppState.WELCOME);
  const [currentRecord, setCurrentRecord] = useState<SymptomRecord | null>(null);
  const [analysisResult, setAnalysisResult] = useState<DiagnosisResult | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [error, setError] = useState<string | null>(null);

  // Load history from localStorage on mount
  useEffect(() => {
    const savedHistory = localStorage.getItem(HISTORY_KEY);
    if (savedHistory) {
      try {
        setHistory(JSON.parse(savedHistory));
      } catch (e) {
        console.error("Failed to parse history", e);
      }
    }
  }, []);

  const handleStart = () => {
    setCurrentPage(AppState.INPUT);
  };

  const handleSubmitSymptoms = async (record: SymptomRecord) => {
    setCurrentRecord(record);
    setCurrentPage(AppState.ANALYZING);
    setError(null);

    try {
      const result = await analyzeSymptoms(record);
      setAnalysisResult(result);
      
      // Save to history
      const newHistoryItem: HistoryItem = {
        id: crypto.randomUUID(),
        timestamp: Date.now(),
        record,
        result
      };
      
      const updatedHistory = [newHistoryItem, ...history];
      setHistory(updatedHistory);
      localStorage.setItem(HISTORY_KEY, JSON.stringify(updatedHistory));
      
      setCurrentPage(AppState.RESULTS);
    } catch (err: any) {
      console.error("Analysis failed", err);
      setError("An error occurred during analysis. Please try again.");
      setCurrentPage(AppState.INPUT);
    }
  };

  const handleViewHistoryItem = (item: HistoryItem) => {
    setCurrentRecord(item.record);
    setAnalysisResult(item.result);
    setCurrentPage(AppState.RESULTS);
  };

  const handleDeleteHistoryItem = (id: string) => {
    const updatedHistory = history.filter(item => item.id !== id);
    setHistory(updatedHistory);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(updatedHistory));
  };

  const handleStartChat = () => {
    setCurrentPage(AppState.CHAT);
  };

  const handleGeneralChat = () => {
    setCurrentPage(AppState.GENERAL_CHAT);
  };

  const handleFeedback = () => {
    setCurrentPage(AppState.FEEDBACK);
  };

  const handleHistoryNav = () => {
    setCurrentPage(AppState.HISTORY);
  };

  const handleReset = () => {
    setCurrentRecord(null);
    setAnalysisResult(null);
    setCurrentPage(AppState.WELCOME);
  };

  return (
    <div className="min-h-screen bg-transparent flex flex-col">
      <Header onHome={handleReset} onFeedback={handleFeedback} onHistory={handleHistoryNav} />
      
      <main className="flex-1 max-w-5xl mx-auto w-full px-4 py-8">
        {error && (
          <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 text-red-700 flex items-center justify-between animate-fade-in">
            <div className="flex items-center">
              <i className="fas fa-exclamation-circle mr-3"></i>
              {error}
            </div>
            <button onClick={() => setError(null)} className="text-red-500 hover:text-red-700">
              <i className="fas fa-times"></i>
            </button>
          </div>
        )}

        {currentPage === AppState.WELCOME && (
          <WelcomeScreen 
            onStart={handleStart} 
            onQuickConsult={handleGeneralChat} 
            onViewHistory={history.length > 0 ? handleHistoryNav : undefined}
          />
        )}

        {currentPage === AppState.INPUT && (
          <SymptomForm onSubmit={handleSubmitSymptoms} initialData={currentRecord} />
        )}

        {currentPage === AppState.ANALYZING && (
          <LoadingOverlay message="Our AI is carefully analyzing your symptoms against medical databases..." />
        )}

        {currentPage === AppState.RESULTS && analysisResult && (
          <ResultsView 
            result={analysisResult} 
            onRestart={handleReset}
            onStartChat={handleStartChat}
            userRecord={currentRecord}
          />
        )}

        {(currentPage === AppState.CHAT || currentPage === AppState.GENERAL_CHAT) && (
          <ChatInterface 
            analysisContext={analysisResult || undefined}
            onBack={() => currentPage === AppState.CHAT ? setCurrentPage(AppState.RESULTS) : setCurrentPage(AppState.WELCOME)}
          />
        )}

        {currentPage === AppState.FEEDBACK && (
          <FeedbackForm onBack={handleReset} />
        )}

        {currentPage === AppState.HISTORY && (
          <HistoryView 
            items={history} 
            onSelectItem={handleViewHistoryItem} 
            onDeleteItem={handleDeleteHistoryItem}
            onBack={handleReset}
          />
        )}
      </main>

      <footer className="py-6 text-center text-slate-400 text-sm border-t border-slate-200 mt-auto bg-white/30 backdrop-blur-sm">
        <p>&copy; {new Date().getFullYear()} HealthSentry AI. For informational purposes only.</p>
        <p className="mt-1 text-[11px]">In case of emergency, call your local emergency services immediately.</p>
      </footer>
    </div>
  );
};

export default App;
