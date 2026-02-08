
import React from 'react';

interface LoadingOverlayProps {
  message: string;
}

const LoadingOverlay: React.FC<LoadingOverlayProps> = ({ message }) => {
  return (
    <div className="flex flex-col items-center justify-center py-32 animate-fade-in">
      <div className="relative w-32 h-32 mb-12">
        {/* Pulsing ring */}
        <div className="absolute inset-0 rounded-full bg-blue-600/5 animate-ping"></div>
        {/* Main spinner */}
        <div className="absolute inset-0 rounded-full border-[6px] border-slate-100 border-t-indigo-900 animate-spin"></div>
        {/* Center icon */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-16 h-16 bg-white rounded-3xl shadow-lg flex items-center justify-center text-indigo-900">
            <i className="fas fa-heart-pulse text-3xl animate-pulse"></i>
          </div>
        </div>
      </div>
      
      <div className="text-center max-w-md px-6">
        <h3 className="text-2xl font-extrabold text-indigo-950 mb-3 tracking-tight">Medical Engine Active</h3>
        <p className="text-slate-500 font-medium leading-relaxed">
          {message}
        </p>
      </div>
      
      <div className="mt-12 flex items-center space-x-3 px-6 py-2 bg-slate-100 rounded-full text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">
        <div className="flex space-x-1.5">
          <div className="w-1.5 h-1.5 bg-indigo-900 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
          <div className="w-1.5 h-1.5 bg-indigo-900 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
          <div className="w-1.5 h-1.5 bg-indigo-900 rounded-full animate-bounce"></div>
        </div>
        <span>Analyzing Modalities</span>
      </div>
    </div>
  );
};

export default LoadingOverlay;
