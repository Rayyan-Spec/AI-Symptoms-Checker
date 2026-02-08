
import React from 'react';

interface CareFinderProps {
  locations: any;
}

const CareFinder: React.FC<CareFinderProps> = ({ locations }) => {
  if (!locations) return null;

  const sources = locations.sources || [];
  const responseText = locations.text || "";

  // Helper to extract phone numbers from text for simple actionable buttons
  const phoneRegex = /(\+?\d{1,4}?[-.\s]?\(?\d{1,3}?\)?[-.\s]?\d{1,4}[-.\s]?\d{1,4}[-.\s]?\d{1,9})/g;
  // Fix: Handle potential null from match() and explicitly type the array as string[]
  const phoneMatches = responseText.match(phoneRegex);
  const phones: string[] = phoneMatches ? Array.from(new Set(phoneMatches)) : [];

  return (
    <div className="space-y-8">
      {/* Alert Banner for Critical Cases */}
      <div className="bg-red-600 text-white p-6 rounded-3xl shadow-lg shadow-red-200 flex items-center space-x-6">
        <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center shrink-0 animate-pulse">
          <i className="fas fa-phone-volume text-2xl"></i>
        </div>
        <div>
          <h4 className="text-xl font-bold mb-1 tracking-tight">Emergency Contact Hub</h4>
          <p className="text-white/80 text-sm font-medium">If this is a life-threatening emergency, call emergency services immediately before searching for facilities.</p>
        </div>
      </div>

      {/* Directory Style Content */}
      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-8">
        <div className="flex items-center justify-between mb-6">
          <h4 className="font-extrabold text-indigo-900 text-lg flex items-center">
            <i className="fas fa-hospital-user mr-3 text-blue-600"></i>
            Facility Directory
          </h4>
          <span className="text-[10px] font-bold bg-blue-50 text-blue-600 px-3 py-1 rounded-full uppercase tracking-widest">Live Grounding</span>
        </div>
        
        <div className="prose prose-slate max-w-none mb-10">
          <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 italic text-slate-700 whitespace-pre-wrap leading-relaxed text-sm">
            {responseText}
          </div>
        </div>

        {/* Actionable Phone List (if found in text) */}
        {phones.length > 0 && (
          <div className="mb-10">
            <h5 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4">Quick Dial Numbers</h5>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {phones.map((phone, idx) => (
                <a 
                  key={idx}
                  href={`tel:${phone.replace(/\s+/g, '')}`}
                  className="flex items-center justify-between p-4 bg-emerald-50 border border-emerald-100 rounded-2xl hover:bg-emerald-600 hover:text-white transition-all group"
                >
                  <span className="font-bold text-emerald-800 group-hover:text-white">{phone}</span>
                  <i className="fas fa-phone-flip text-emerald-400 group-hover:text-white/50"></i>
                </a>
              ))}
            </div>
          </div>
        )}

        {/* Map Links */}
        <div>
          <h5 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4">Navigation & Navigation Verified Info</h5>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {sources.map((chunk: any, i: number) => (
              chunk.maps && (
                <a 
                  key={i} 
                  href={chunk.maps.uri} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex items-start p-5 bg-white border border-slate-200 rounded-[1.5rem] hover:border-blue-500 hover:shadow-md transition-all group"
                >
                  <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center mr-4 group-hover:bg-blue-600 group-hover:text-white transition-colors shrink-0">
                    <i className="fas fa-route"></i>
                  </div>
                  <div className="flex-1 overflow-hidden">
                    <h5 className="font-extrabold text-indigo-950 truncate mb-1 group-hover:text-blue-700 transition-colors">{chunk.maps.title || 'Medical Facility'}</h5>
                    <p className="text-xs text-slate-500 font-medium line-clamp-1 mb-2">Verified via Google Maps</p>
                    <span className="text-[10px] text-blue-600 font-bold uppercase tracking-tight flex items-center">
                      Navigate to Facility
                      <i className="fas fa-arrow-right ml-2 text-[8px] transition-transform group-hover:translate-x-1"></i>
                    </span>
                  </div>
                </a>
              )
            ))}
          </div>
        </div>
      </div>

      <div className="text-center px-6">
        <p className="text-[11px] text-slate-400 font-medium">
          Note: Phone numbers and addresses are retrieved via real-time search grounding. 
          Please verify directly when calling as facility availability may change.
        </p>
      </div>
    </div>
  );
};

export default CareFinder;
