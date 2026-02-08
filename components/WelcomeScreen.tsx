
import React from 'react';

interface WelcomeScreenProps {
  onStart: () => void;
  onQuickConsult: () => void;
  onViewHistory?: () => void;
}

const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onStart, onQuickConsult, onViewHistory }) => {
  return (
    <div className="max-w-6xl mx-auto py-16 px-6 animate-fade-in">
      {/* Hero Section */}
      <div className="text-center mb-20 relative">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-64 bg-blue-400/10 blur-[100px] -z-10 rounded-full"></div>
        
        <div className="mb-8 inline-flex items-center space-x-2 px-4 py-2 bg-blue-50 text-blue-700 rounded-full text-xs font-bold uppercase tracking-widest shadow-sm border border-blue-100">
          <i className="fas fa-microchip animate-pulse"></i>
          <span>Gemini 3 Pro Diagnostic Engine</span>
        </div>
        
        <h1 className="text-5xl md:text-7xl font-extrabold text-indigo-950 mb-8 tracking-tighter leading-[1.1]">
          Precision Triage <br/>
          <span className="text-blue-600">at the Speed of AI</span>
        </h1>
        
        <p className="text-xl text-slate-600 mb-12 max-w-3xl mx-auto leading-relaxed font-medium">
          Professional-grade symptom analysis and medical guidance. We combine advanced visual triage with linguistic context to help you understand your health.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
          <button 
            onClick={onStart}
            className="w-full sm:w-auto px-10 py-5 bg-indigo-900 text-white font-bold rounded-2xl shadow-2xl shadow-indigo-900/30 hover:bg-indigo-950 hover:translate-y-[-2px] active:translate-y-0 transition-all flex items-center justify-center text-lg"
          >
            Start Symptom Analysis
            <i className="fas fa-chevron-right ml-4 text-sm opacity-50"></i>
          </button>
          <button 
            onClick={onQuickConsult}
            className="w-full sm:w-auto px-10 py-5 bg-white border-2 border-slate-200 text-indigo-900 font-bold rounded-2xl hover:border-blue-600 hover:text-blue-600 hover:translate-y-[-2px] active:translate-y-0 transition-all flex items-center justify-center text-lg shadow-sm"
          >
            <i className="fas fa-stethoscope mr-4 text-blue-600"></i>
            Consult AI Bot
          </button>
        </div>
      </div>

      {/* Feature Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-20">
        {[
          {
            icon: 'fa-user-md',
            color: 'blue',
            title: 'Clinical Accuracy',
            desc: 'Multi-modal analysis processing text inputs and photographic evidence simultaneously.'
          },
          {
            icon: 'fa-brain',
            color: 'purple',
            title: 'Deep Reasoning',
            desc: 'Gemini 3 Pro powered logic checks for interactions with your reported medical history.'
          },
          {
            icon: 'fa-location-crosshairs',
            color: 'emerald',
            title: 'Immediate Care',
            desc: 'Automated clinic finding integrated with Google Maps for urgent specialist referral.'
          }
        ].map((feature, i) => (
          <div key={i} className="clinical-card p-10 flex flex-col items-center text-center group">
            <div className={`w-16 h-16 bg-${feature.color}-50 text-${feature.color}-600 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 group-hover:bg-${feature.color}-600 group-hover:text-white transition-all duration-300`}>
              <i className={`fas ${feature.icon} text-2xl`}></i>
            </div>
            <h3 className="font-extrabold text-indigo-950 text-xl mb-4 tracking-tight">{feature.title}</h3>
            <p className="text-slate-500 text-sm leading-relaxed font-medium">{feature.desc}</p>
          </div>
        ))}
      </div>

      {/* Institutional Disclaimer */}
      <div className="bg-slate-900 rounded-[3rem] p-10 md:p-16 text-white relative overflow-hidden shadow-2xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-600/20 blur-[100px] -z-0"></div>
        <div className="relative z-10 flex flex-col md:flex-row items-center gap-10">
          <div className="w-20 h-20 bg-white/10 rounded-3xl flex items-center justify-center shrink-0 backdrop-blur-md border border-white/10">
            <i className="fas fa-triangle-exclamation text-3xl text-amber-400"></i>
          </div>
          <div className="text-left">
            <h4 className="text-2xl font-bold mb-3 tracking-tight">Institutional Safety Disclaimer</h4>
            <p className="text-slate-300 leading-relaxed font-medium">
              HealthSentry AI is a preliminary triage tool designed for informational purposes. It is NOT a substitute for professional medical diagnosis, advice, or treatment. We do not store private medical data on our servers; all analysis is processed in real-time.
              <span className="block mt-4 font-bold text-red-400 uppercase tracking-widest text-xs">
                In a medical emergency, do not use this app. Contact emergency services immediately.
              </span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WelcomeScreen;
