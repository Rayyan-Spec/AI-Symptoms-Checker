
import React, { useState, useRef } from 'react';
import { SymptomRecord } from '../types';

interface SymptomFormProps {
  onSubmit: (record: SymptomRecord) => void;
  initialData: SymptomRecord | null;
}

const SymptomForm: React.FC<SymptomFormProps> = ({ onSubmit, initialData }) => {
  const [formData, setFormData] = useState<Partial<SymptomRecord>>(initialData || {
    description: '',
    duration: '',
    severity: 'moderate',
    age: 30,
    gender: 'Prefer not to say',
    additionalInfo: '',
    imageUrl: undefined
  });

  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSeveritySelect = (level: SymptomRecord['severity']) => {
    setFormData(prev => ({ ...prev, severity: level }));
  };

  const handleAgeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({ ...prev, age: parseInt(e.target.value) }));
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setIsUploading(true);
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, imageUrl: reader.result as string }));
        setIsUploading(false);
      };
      reader.onerror = () => {
        alert("Failed to read file. Please try again.");
        setIsUploading(false);
      };
      reader.readAsDataURL(file);
    }
  };

  const removePhoto = () => {
    setFormData(prev => ({ ...prev, imageUrl: undefined }));
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.description) return;
    onSubmit(formData as SymptomRecord);
  };

  const severityOptions = [
    { id: 'low', label: 'Mild', desc: 'Easily ignored', icon: 'fa-face-smile', color: 'emerald', weight: 1 },
    { id: 'moderate', label: 'Moderate', desc: 'Interferes with tasks', icon: 'fa-face-meh', color: 'amber', weight: 2 },
    { id: 'high', label: 'Severe', desc: 'Difficult to function', icon: 'fa-face-frown', color: 'orange', weight: 3 },
    { id: 'severe', label: 'Emergency', desc: 'Extreme distress', icon: 'fa-circle-exclamation', color: 'red', weight: 4 }
  ];

  const currentSeverity = severityOptions.find(o => o.id === formData.severity) || severityOptions[1];
  const severityWidth = (currentSeverity.weight / 4) * 100;
  
  const getMeterColor = () => {
    switch (formData.severity) {
      case 'low': return 'bg-emerald-500';
      case 'moderate': return 'bg-amber-500';
      case 'high': return 'bg-orange-500';
      case 'severe': return 'bg-red-600';
      default: return 'bg-blue-500';
    }
  };

  return (
    <div className="max-w-2xl mx-auto bg-white rounded-3xl shadow-xl overflow-hidden animate-slide-up border border-slate-100">
      <div className="bg-blue-600 px-8 py-6 text-white">
        <h2 className="text-2xl font-bold">Health Assessment Form</h2>
        <p className="opacity-90 mt-1">Provide details for a precise AI-powered diagnostic check.</p>
      </div>
      
      <form onSubmit={handleSubmit} className="p-8 space-y-8">
        {/* Textual Description Section */}
        <div>
          <label className="block text-sm font-bold text-slate-700 mb-1">
            What symptoms are you experiencing? <span className="text-red-500">*</span>
          </label>
          <p className="text-[11px] text-slate-500 mb-3">Describe your feelings, where it hurts, and any specific sensations.</p>
          <textarea
            name="description"
            required
            value={formData.description}
            onChange={handleChange}
            placeholder="e.g., Sharp pain in lower back when bending, started yesterday morning. Also feeling a bit of numbness in the left leg..."
            className="w-full h-32 px-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none resize-none text-sm"
          />
        </div>

        {/* Visual Evidence Section */}
        <div className="bg-slate-50 rounded-2xl p-6 border border-slate-100 border-dashed">
          <div className="flex items-center justify-between mb-4">
            <div>
              <label className="block text-sm font-bold text-slate-700">Visual Evidence (Optional)</label>
              <p className="text-[11px] text-slate-500">Upload an image of the affected area for visual triage.</p>
            </div>
            {formData.imageUrl && (
              <button 
                type="button" 
                onClick={removePhoto}
                className="text-xs font-bold text-red-500 hover:text-red-600"
              >
                Remove Photo
              </button>
            )}
          </div>

          {!formData.imageUrl ? (
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex-1 py-4 bg-white border border-slate-200 rounded-xl text-slate-600 hover:border-blue-400 hover:text-blue-600 transition-all flex flex-col items-center justify-center space-y-1 group"
              >
                <i className="fas fa-camera text-lg group-hover:scale-110 transition-transform"></i>
                <span className="text-xs font-bold">Capture / Upload</span>
              </button>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handlePhotoUpload}
                accept="image/*"
                className="hidden"
              />
            </div>
          ) : (
            <div className="relative group w-full aspect-video sm:aspect-auto sm:h-48 overflow-hidden rounded-xl border-2 border-blue-100 shadow-inner">
              <img 
                src={formData.imageUrl} 
                alt="Medical evidence" 
                className="w-full h-full object-contain bg-slate-100"
              />
              <div className="absolute inset-0 bg-blue-600/10 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none flex items-center justify-center">
                 <span className="bg-white/90 px-3 py-1 rounded-full text-[10px] font-bold text-blue-600 shadow-sm">Image Attached</span>
              </div>
            </div>
          )}
          {isUploading && (
            <div className="mt-2 flex items-center text-blue-600 text-xs font-bold">
              <i className="fas fa-spinner fa-spin mr-2"></i>
              Processing image...
            </div>
          )}
        </div>

        {/* Vital Info Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-3">Duration</label>
            <input
              type="text"
              name="duration"
              value={formData.duration}
              onChange={handleChange}
              placeholder="e.g., 2 days, 1 week"
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 transition-all outline-none text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-3">Age</label>
            <input
              type="number"
              name="age"
              min="0"
              max="120"
              value={formData.age}
              onChange={handleAgeChange}
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 transition-all outline-none text-sm"
            />
          </div>
        </div>

        {/* Severity Selection */}
        <div className="space-y-6">
          <div className="flex flex-col items-center">
            <label className="block text-sm font-bold text-slate-700 mb-2 underline decoration-slate-200 underline-offset-8 uppercase tracking-widest text-[11px]">
              Clinical Severity Meter
            </label>
            
            {/* Visual Progress Bar */}
            <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden mb-8 relative border border-slate-200/50">
              <div 
                className={`h-full transition-all duration-500 ease-out shadow-lg ${getMeterColor()}`}
                style={{ width: `${severityWidth}%` }}
              ></div>
              {/* Markers */}
              <div className="absolute inset-0 flex justify-between pointer-events-none px-[12.5%] md:px-[12.5%]">
                <div className="w-0.5 h-full bg-white/30"></div>
                <div className="w-0.5 h-full bg-white/30"></div>
                <div className="w-0.5 h-full bg-white/30"></div>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 w-full">
              {severityOptions.map((opt) => {
                const isActive = formData.severity === opt.id;
                const colorMap: any = {
                  emerald: isActive ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-emerald-50 text-emerald-700 border-emerald-100 hover:border-emerald-300',
                  amber: isActive ? 'bg-amber-500 text-white border-amber-500' : 'bg-amber-50 text-amber-700 border-amber-100 hover:border-amber-300',
                  orange: isActive ? 'bg-orange-500 text-white border-orange-500' : 'bg-orange-50 text-orange-700 border-orange-100 hover:border-orange-300',
                  red: isActive ? 'bg-red-600 text-white border-red-600 animate-pulse' : 'bg-red-50 text-red-700 border-red-100 hover:border-red-300',
                };

                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleSeveritySelect(opt.id as any)}
                    className={`flex flex-col items-center justify-center p-4 rounded-2xl border-2 transition-all duration-300 group ${colorMap[opt.color]} ${isActive ? 'scale-105 shadow-xl z-10 -translate-y-1' : 'opacity-70 hover:opacity-100'}`}
                  >
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-3 transition-colors ${isActive ? 'bg-white/20' : 'bg-white shadow-sm'}`}>
                      <i className={`fas ${opt.icon} text-lg ${isActive ? 'text-white' : `text-${opt.color}-600`}`}></i>
                    </div>
                    <span className="text-[11px] font-black uppercase tracking-wider">{opt.label}</span>
                    <span className={`text-[9px] mt-1 text-center leading-tight font-medium ${isActive ? 'text-white/80' : 'text-slate-500'}`}>
                      {opt.desc}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Demographics & History */}
        <div className="space-y-6">
          <div>
            <label className="block text-sm font-bold text-slate-700 mb-3">Gender (Assigned at Birth)</label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {['Male', 'Female', 'Non-binary', 'Other'].map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setFormData(prev => ({ ...prev, gender: g }))}
                  className={`px-3 py-2 rounded-xl text-xs font-bold border-2 transition-all ${
                    formData.gender === g 
                    ? 'bg-blue-600 border-blue-600 text-white shadow-sm' 
                    : 'bg-white border-slate-100 text-slate-500 hover:border-slate-200'
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-slate-700 mb-1">Additional Medical Context</label>
            <p className="text-[11px] text-slate-500 mb-3">Pre-existing conditions, allergies, or current medications.</p>
            <textarea
              name="additionalInfo"
              value={formData.additionalInfo}
              onChange={handleChange}
              placeholder="e.g., History of high blood pressure, currently taking Lisinopril. Allergic to penicillin. Diagnosed with Type 2 Diabetes in 2018..."
              className="w-full h-28 px-4 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none resize-none text-sm"
            />
          </div>
        </div>

        {/* Submission */}
        <div className="pt-4">
          <button
            type="submit"
            className="w-full py-5 bg-blue-600 text-white font-bold rounded-2xl shadow-xl shadow-blue-100 hover:bg-blue-700 transition-all active:scale-95 flex items-center justify-center space-x-3"
          >
            <i className="fas fa-brain text-lg opacity-80"></i>
            <span>Analyze with AI Doctor</span>
          </button>
          <p className="text-[10px] text-slate-400 text-center mt-4 px-6 leading-relaxed">
            By analyzing these symptoms, you acknowledge this is a high-level triage tool. 
            All results should be discussed with a medical professional.
          </p>
        </div>
      </form>
    </div>
  );
};

export default SymptomForm;
