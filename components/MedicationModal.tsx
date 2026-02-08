
import React from 'react';
import { MedicationSuggestion } from '../types';

interface MedicationModalProps {
  medication: MedicationSuggestion;
  onClose: () => void;
  userHistory?: string;
}

const MedicationModal: React.FC<MedicationModalProps> = ({ medication, onClose, userHistory }) => {
  // Helper to highlight keywords in user history
  const highlightHistory = (text: string, terms: string[]) => {
    if (!terms || terms.length === 0) return text;
    const regex = new RegExp(`(${terms.map(t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`, 'gi');
    const parts = text.split(regex);
    
    return parts.map((part, i) => 
      terms.some(t => t.toLowerCase() === part.toLowerCase()) ? (
        <mark key={i} className="bg-red-200 text-red-900 px-1 rounded font-bold">{part}</mark>
      ) : part
    );
  };

  return (
    <div className="fixed inset-0 z-[110] bg-slate-900/60 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in">
      <div className="bg-white w-full max-w-2xl rounded-[2.5rem] overflow-hidden shadow-2xl animate-scale-in">
        {/* Header */}
        <div className={`p-8 text-white ${medication.interactionWarning ? 'bg-amber-600' : 'bg-slate-900'}`}>
          <div className="flex justify-between items-start mb-6">
            <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm">
              <i className={`fas ${medication.interactionWarning ? 'fa-triangle-exclamation' : 'fa-pills'} text-2xl`}></i>
            </div>
            <button onClick={onClose} className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-white/20 transition-colors">
              <i className="fas fa-times"></i>
            </button>
          </div>
          <div className="flex items-center space-x-3 mb-2">
            <h3 className="text-3xl font-extrabold">{medication.name}</h3>
            <span className="px-3 py-1 bg-white/20 rounded-lg text-[10px] font-bold uppercase tracking-widest">{medication.type}</span>
          </div>
          <p className="text-white/80 font-medium">{medication.purpose}</p>
        </div>

        {/* Content */}
        <div className="p-8 space-y-8 max-h-[60vh] overflow-y-auto">
          {/* Interaction Alert */}
          {medication.interactionWarning && (
            <div className="bg-red-50 border-2 border-red-100 p-6 rounded-2xl">
              <div className="flex items-center space-x-3 mb-3">
                <div className="w-8 h-8 bg-red-600 text-white rounded-lg flex items-center justify-center animate-pulse">
                  <i className="fas fa-biohazard text-sm"></i>
                </div>
                <h4 className="text-red-900 font-extrabold text-sm uppercase tracking-tight">Interaction Risk Analysis</h4>
              </div>
              
              <p className="text-red-800 text-sm leading-relaxed font-bold mb-5 italic bg-white/50 p-3 rounded-xl border border-red-100">
                "{medication.interactionWarning}"
              </p>

              {userHistory && (
                <div className="space-y-4">
                  <div>
                    <span className="text-[10px] font-bold text-red-400 uppercase tracking-widest block mb-2">Patient Profile Context:</span>
                    <p className="text-xs text-slate-600 leading-relaxed p-4 bg-white rounded-xl border border-red-50">
                      {highlightHistory(userHistory, medication.conflictingHistoryItems || [])}
                    </p>
                  </div>
                  
                  {medication.conflictingHistoryItems && medication.conflictingHistoryItems.length > 0 && (
                    <div>
                      <span className="text-[10px] font-bold text-red-400 uppercase tracking-widest block mb-2">Identified Conflict Points:</span>
                      <div className="flex flex-wrap gap-2">
                        {medication.conflictingHistoryItems.map((item, idx) => (
                          <span key={idx} className="px-3 py-1.5 bg-red-600 text-white text-[10px] font-bold rounded-lg shadow-sm flex items-center">
                            <i className="fas fa-link mr-2 text-[8px] opacity-70"></i>
                            {item}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Key Facts Grid */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100">
              <div className="text-blue-600 mb-2">
                <i className="fas fa-weight-hanging"></i>
              </div>
              <h5 className="text-[10px] font-bold text-slate-400 uppercase mb-1">Standard Dosage</h5>
              <p className="text-sm font-bold text-slate-800">{medication.dosage || 'Consult Physician'}</p>
            </div>
            <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100">
              <div className="text-emerald-600 mb-2">
                <i className="fas fa-clock"></i>
              </div>
              <h5 className="text-[10px] font-bold text-slate-400 uppercase mb-1">Administration</h5>
              <p className="text-sm font-bold text-slate-800">{medication.administration || 'Per directions'}</p>
            </div>
          </div>

          {/* Side Effects */}
          <div>
            <h5 className="text-sm font-bold text-slate-800 mb-4 flex items-center">
              <i className="fas fa-list-check mr-2 text-slate-400"></i>
              Common Side Effects
            </h5>
            <div className="flex flex-wrap gap-2">
              {medication.sideEffects?.map((effect, i) => (
                <span key={i} className="px-4 py-2 bg-slate-100 text-slate-600 rounded-xl text-xs font-semibold">
                  {effect}
                </span>
              ))}
            </div>
          </div>

          {/* Safety Warning */}
          <div className="bg-amber-50 p-5 rounded-2xl border border-amber-100">
            <h5 className="text-amber-800 font-bold text-xs mb-2 flex items-center">
              <i className="fas fa-shield-halved mr-2"></i>
              Safety Notice
            </h5>
            <p className="text-amber-700 text-xs leading-relaxed">
              {medication.safetyWarning}
            </p>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-8 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
          <button 
            onClick={() => window.print()} 
            className="flex items-center space-x-2 text-slate-500 hover:text-blue-600 transition-colors text-sm font-bold"
          >
            <i className="fas fa-print"></i>
            <span>Print for Doctor</span>
          </button>
          <button 
            onClick={onClose}
            className="px-8 py-3 bg-slate-900 text-white font-bold rounded-2xl hover:bg-slate-800 transition-all shadow-lg active:scale-95"
          >
            I Understand
          </button>
        </div>
      </div>
    </div>
  );
};

export default MedicationModal;
