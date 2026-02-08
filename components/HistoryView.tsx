
import React from 'react';
import { HistoryItem } from '../types';

interface HistoryViewProps {
  items: HistoryItem[];
  onSelectItem: (item: HistoryItem) => void;
  onDeleteItem: (id: string) => void;
  onBack: () => void;
}

const SeveritySparkline: React.FC<{ data: number[], currentIdx: number }> = ({ data, currentIdx }) => {
  if (data.length < 2) {
    return (
      <div className="flex flex-col items-center opacity-40">
        <div className="w-24 h-[30px] border-b-2 border-slate-200 border-dashed mb-1.5"></div>
        <span className="text-[7px] font-black text-slate-400 uppercase tracking-[0.2em]">Baseline Set</span>
      </div>
    );
  }

  const width = 110;
  const height = 44;
  const padding = 6;
  
  // Map 1-4 to height (4 is severe/top, 1 is low/bottom)
  const getY = (val: number) => height - padding - ((val - 1) / 3) * (height - 2 * padding);
  const getX = (idx: number) => padding + (idx / (data.length - 1)) * (width - 2 * padding);

  const points = data.map((val, i) => `${getX(i)},${getY(val)}`).join(' ');
  
  // Create area path for the clinical gradient
  const areaPoints = [
    `${getX(0)},${height}`,
    ...data.map((val, i) => `${getX(i)},${getY(val)}`),
    `${getX(data.length - 1)},${height}`
  ].join(' ');

  // Trend detection logic
  const last = data[data.length - 1];
  const prev = data[data.length - 2];
  let trendText = "Stable";
  let trendColor = "text-slate-400";
  let trendIcon = "fa-minus";
  let trendBg = "bg-slate-50";

  if (last > prev) {
    trendText = "Worsening";
    trendColor = "text-red-600";
    trendIcon = "fa-arrow-trend-up";
    trendBg = "bg-red-50";
  } else if (last < prev) {
    trendText = "Improving";
    trendColor = "text-emerald-600";
    trendIcon = "fa-arrow-trend-down";
    trendBg = "bg-emerald-50";
  }

  return (
    <div className="flex flex-col items-end space-y-2">
      <div className="relative group">
        <svg width={width} height={height} className="overflow-visible">
          <defs>
            <linearGradient id="sparklineGradient" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.15" />
              <stop offset="100%" stopColor="#3b82f6" stopOpacity="0" />
            </linearGradient>
          </defs>
          <polyline
            fill="url(#sparklineGradient)"
            points={areaPoints}
            className="transition-all duration-500"
          />
          <polyline
            fill="none"
            stroke="#3b82f6"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={points}
            className="drop-shadow-sm"
          />
          {data.map((val, i) => (
            <g key={i}>
              <circle
                cx={getX(i)}
                cy={getY(val)}
                r={i === currentIdx ? 4 : 2}
                fill={i === currentIdx ? '#2563eb' : '#cbd5e1'}
                className={i === currentIdx ? 'animate-pulse' : 'opacity-60'}
              />
              {i === currentIdx && (
                 <circle
                    cx={getX(i)}
                    cy={getY(val)}
                    r={7}
                    fill="#2563eb"
                    fillOpacity="0.1"
                    className="animate-ping"
                 />
              )}
            </g>
          ))}
        </svg>
      </div>
      <div className={`px-2.5 py-1 rounded-lg ${trendBg} ${trendColor} flex items-center text-[8px] font-black uppercase tracking-widest border border-current border-opacity-10`}>
        <i className={`fas ${trendIcon} mr-1.5 text-[10px]`}></i>
        {trendText}
      </div>
    </div>
  );
};

const HistoryView: React.FC<HistoryViewProps> = ({ items, onSelectItem, onDeleteItem, onBack }) => {
  const formatDate = (timestamp: number) => {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(new Date(timestamp));
  };

  const getUrgencyIcon = (urgency: string) => {
    switch (urgency.toLowerCase()) {
      case 'emergency': return 'fa-triangle-exclamation text-red-500';
      case 'urgent': return 'fa-circle-exclamation text-amber-500';
      default: return 'fa-circle-check text-emerald-500';
    }
  };

  const severityScore: Record<string, number> = {
    'low': 1,
    'moderate': 2,
    'high': 3,
    'severe': 4
  };

  // Sort chronologically for accurate trend line plotting
  const sortedItems = [...items].sort((a, b) => a.timestamp - b.timestamp);

  return (
    <div className="max-w-4xl mx-auto animate-slide-up pb-20">
      <div className="flex items-center justify-between mb-12 px-4">
        <div>
          <h2 className="text-4xl font-black text-slate-900 tracking-tight flex items-center">
            <i className="fas fa-folder-medical text-blue-600 mr-4"></i>
            Clinical History
          </h2>
          <p className="text-slate-500 font-medium mt-1">Reviewing your stored medical triage records</p>
        </div>
        <button 
          onClick={onBack}
          className="px-6 py-3 bg-white border border-slate-200 text-slate-600 font-bold rounded-2xl hover:bg-slate-50 hover:text-blue-600 transition-all flex items-center shadow-sm group"
        >
          <i className="fas fa-arrow-left mr-3 group-hover:-translate-x-1 transition-transform"></i>
          Back
        </button>
      </div>

      {items.length === 0 ? (
        <div className="bg-white rounded-[3rem] p-24 text-center border border-slate-100 shadow-xl shadow-slate-200/50">
          <div className="w-24 h-24 bg-slate-50 text-slate-200 rounded-[2.5rem] flex items-center justify-center mx-auto mb-8 border border-slate-100">
            <i className="fas fa-notes-medical text-4xl"></i>
          </div>
          <h3 className="text-2xl font-black text-slate-900 mb-3">History Empty</h3>
          <p className="text-slate-500 mb-10 max-w-sm mx-auto leading-relaxed">
            You haven't performed any triage checks yet. Your symptom trends will appear here.
          </p>
          <button 
            onClick={onBack}
            className="px-10 py-5 bg-blue-600 text-white font-black rounded-3xl hover:bg-blue-700 transition-all shadow-2xl shadow-blue-200 uppercase tracking-widest text-xs"
          >
            Start First Triage
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6">
          {items.map((item) => {
            // Context Window: Find index in chronological sort and grab up to 4 preceding items
            const chronIndex = sortedItems.findIndex(si => si.id === item.id);
            const trendWindow = sortedItems.slice(Math.max(0, chronIndex - 4), chronIndex + 1);
            const trendData = trendWindow.map(tw => severityScore[tw.record.severity] || 1);
            const currentTrendIdx = trendWindow.length - 1;

            return (
              <div 
                key={item.id}
                className="bg-white rounded-[2.5rem] border border-slate-100 p-8 shadow-sm hover:shadow-2xl hover:-translate-y-1 transition-all group relative overflow-hidden"
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-10">
                  <div className="flex-1 cursor-pointer" onClick={() => onSelectItem(item)}>
                    <div className="flex items-center space-x-4 mb-4">
                      <div className="px-3 py-1 bg-slate-100 rounded-lg text-[9px] font-black text-slate-400 uppercase tracking-[0.2em]">
                        {formatDate(item.timestamp)}
                      </div>
                      <div className="flex items-center text-blue-600 font-black text-[10px] uppercase tracking-widest">
                        <i className="fas fa-id-card-clip mr-2 opacity-40"></i>
                        {item.record.gender}, {item.record.age}y
                      </div>
                    </div>
                    
                    <h4 className="text-2xl font-black text-slate-900 tracking-tight flex items-center mb-4">
                      <i className={`fas ${getUrgencyIcon(item.result.potentialConditions[0]?.urgency || 'routine')} mr-4 text-xl`}></i>
                      {item.result.potentialConditions[0]?.name || 'Routine Check'}
                    </h4>

                    <p className="text-slate-500 text-sm leading-relaxed italic mb-6 pr-10 line-clamp-2 bg-slate-50 p-5 rounded-[1.5rem] border border-slate-100/50">
                      "{item.record.description}"
                    </p>

                    <div className="flex items-center space-x-4">
                      <span className="px-4 py-1.5 bg-blue-600 text-white rounded-xl text-[9px] font-black uppercase tracking-widest shadow-lg shadow-blue-100">
                        {item.result.potentialConditions[0]?.recommendedSpecialist || 'GP Reference'}
                      </span>
                      <span className="text-xs text-blue-600 font-bold group-hover:underline flex items-center">
                        View Details <i className="fas fa-arrow-right ml-2 text-[8px]"></i>
                      </span>
                    </div>
                  </div>

                  {/* Severity Context Panel */}
                  <div className="flex flex-row md:flex-col items-center justify-between md:justify-center bg-slate-50 p-6 rounded-[2rem] border border-slate-100 min-w-[150px] gap-6">
                    <SeveritySparkline data={trendData} currentIdx={currentTrendIdx} />
                    
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        if(confirm("Permanently delete this medical record?")) onDeleteItem(item.id);
                      }}
                      className="p-3.5 text-slate-300 hover:text-red-500 transition-colors bg-white rounded-xl shadow-sm hover:shadow-md active:scale-95"
                      title="Delete Record"
                    >
                      <i className="fas fa-trash-can text-sm"></i>
                    </button>
                  </div>
                </div>

                {/* Left-side severity ribbon */}
                <div className={`absolute left-0 top-0 bottom-0 w-2.5 ${
                  item.record.severity === 'severe' ? 'bg-red-500' :
                  item.record.severity === 'high' ? 'bg-orange-500' :
                  item.record.severity === 'moderate' ? 'bg-amber-500' : 'bg-emerald-500'
                }`}></div>
              </div>
            );
          })}
          
          <div className="mt-16 text-center">
            <div className="inline-flex items-center px-8 py-3 bg-slate-900 rounded-2xl text-white text-[10px] font-bold uppercase tracking-[0.2em] shadow-2xl">
              <i className="fas fa-shield-halved mr-3 text-blue-400"></i>
              On-Device Encrypted Storage
            </div>
            <p className="text-xs text-slate-400 mt-5 italic max-w-sm mx-auto leading-relaxed">
              Medical records are stored in your browser's secure local storage. No health data is uploaded to our central servers.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default HistoryView;
