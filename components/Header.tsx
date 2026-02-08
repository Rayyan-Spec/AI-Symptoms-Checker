
import React from 'react';

interface HeaderProps {
  onHome: () => void;
  onFeedback: () => void;
  onHistory: () => void;
}

const Header: React.FC<HeaderProps> = ({ onHome, onFeedback, onHistory }) => {
  return (
    <header className="glass-header sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-6 h-20 flex items-center justify-between">
        <div 
          className="flex items-center space-x-3 cursor-pointer group" 
          onClick={onHome}
        >
          <div className="w-11 h-11 bg-indigo-900 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-indigo-900/20 group-hover:scale-110 transition-transform duration-300">
            <i className="fas fa-shield-heart text-xl"></i>
          </div>
          <div className="flex flex-col">
            <span className="font-extrabold text-xl text-indigo-950 tracking-tight leading-none">
              HealthSentry<span className="text-blue-600">AI</span>
            </span>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">Clinical Companion</span>
          </div>
        </div>
        
        <nav className="hidden lg:flex items-center space-x-8">
          <button onClick={onHome} className="text-slate-500 hover:text-indigo-900 font-semibold transition-colors text-sm">Home</button>
          <button onClick={onHistory} className="text-slate-500 hover:text-indigo-900 font-semibold transition-colors text-sm">Case History</button>
          <button onClick={onFeedback} className="text-slate-500 hover:text-indigo-900 font-semibold transition-colors text-sm">App Feedback</button>
        </nav>

        <div className="flex items-center space-x-4">
          <button 
            onClick={onHistory}
            className="hidden sm:flex items-center space-x-2 px-5 py-2.5 bg-white border border-slate-200 text-slate-600 rounded-2xl hover:bg-slate-50 hover:border-indigo-200 transition-all text-sm font-bold shadow-sm"
          >
            <i className="fas fa-notes-medical text-blue-500"></i>
            <span>Records</span>
          </button>
          <button 
            onClick={onHome}
            className="hidden sm:flex items-center space-x-2 px-6 py-2.5 bg-indigo-900 text-white rounded-2xl hover:bg-indigo-950 transition-all text-sm font-bold shadow-lg shadow-indigo-900/20"
          >
            <i className="fas fa-plus-circle"></i>
            <span>New Triage</span>
          </button>
          <button className="p-2 text-slate-400 hover:text-indigo-900 transition-colors lg:hidden" onClick={onHistory}>
            <i className="fas fa-ellipsis-v"></i>
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;
