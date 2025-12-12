export enum RiskLevel {
  LOW = 'Low',
  MEDIUM = 'Medium',
  HIGH = 'High'
}

export interface VitalSign {
  label: string;
  value: number;
  unit: string;
  status: 'normal' | 'warning' | 'critical';
}

export interface Medication {
  name: string;
  dosage: string;
  frequency: string;
}

export interface AnalysisResult {
  id: string;        // Unique identifier for the record
  timestamp: number; // Time of analysis
  rawTranscription: string;
  patientName: string;
  visitDate: string;
  vitals: {
    systolicBP: number;
    diastolicBP: number;
    heartRate: number;
    weightKg: number;
    bloodSugar: number;
  };
  medications: Medication[];
  detectedPatterns: string[];
  riskLevel: RiskLevel;
  recommendations: string[];
}

export interface AppState {
  view: 'upload' | 'dashboard' | 'history';
  isAnalyzing: boolean;
  currentAnalysis: AnalysisResult | null;
  history: AnalysisResult[];
  error: string | null;
}