
export interface SymptomRecord {
  id: string;
  description: string;
  duration: string;
  severity: 'low' | 'moderate' | 'high' | 'severe';
  age: number;
  gender: string;
  additionalInfo?: string;
  imageUrl?: string; // Base64 encoded image data URL
}

export interface MedicationSuggestion {
  name: string;
  type: string; // e.g., OTC, Prescription-only
  purpose: string;
  safetyWarning: string;
  interactionWarning?: string;
  conflictingHistoryItems?: string[]; // Specific phrases from user history causing the conflict
  sideEffects: string[];
  dosage: string;
  administration: string;
}

export interface DiagnosisResult {
  potentialConditions: Array<{
    name: string;
    likelihood: 'Low' | 'Medium' | 'High';
    description: string;
    commonSymptoms: string[];
    urgency: 'Routine' | 'Urgent' | 'Emergency';
    recommendedSpecialist: string;
  }>;
  overallSummary: string;
  recommendedNextSteps: string[];
  medicationSuggestions: MedicationSuggestion[];
  disclaimer: string;
}

export interface HistoryItem {
  id: string;
  timestamp: number;
  record: SymptomRecord;
  result: DiagnosisResult;
}

export interface MapSource {
  title: string;
  uri: string;
}

export enum AppState {
  WELCOME = 'WELCOME',
  INPUT = 'INPUT',
  ANALYZING = 'ANALYZING',
  RESULTS = 'RESULTS',
  CHAT = 'CHAT',
  GENERAL_CHAT = 'GENERAL_CHAT',
  FEEDBACK = 'FEEDBACK',
  HISTORY = 'HISTORY'
}
