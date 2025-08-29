export interface FamilyMember {
  id: string;
  name: string;
  relationship: string;
  age: number;
  avatar?: string;
  vitals: HealthVitals;
  medications: Medication[];
  appointments: Appointment[];
  emergencyContacts: EmergencyContact[];
}

export interface HealthVitals {
  heartRate?: number;
  bloodPressure?: {
    systolic: number;
    diastolic: number;
  };
  bloodGlucose?: number;
  weight?: number;
  temperature?: number;
  lastUpdated: Date;
}

export interface Medication {
  id: string;
  name: string;
  dosage: string;
  frequency: string;
  nextDue: Date;
  color: string;
}

export interface Appointment {
  id: string;
  title: string;
  doctor: string;
  date: Date;
  type: 'checkup' | 'specialist' | 'lab' | 'emergency';
}

export interface EmergencyContact {
  id: string;
  name: string;
  relationship: string;
  phone: string;
  priority: number;
}

export interface AIAnalysis {
  id: string;
  documentType: string;
  extractedText: string;
  analysis: string;
  summary: string;
  recommendations: string[];
  alerts: string[];
  createdAt: Date;
  memberId: string;
}

export interface AppConfig {
  aiApiEndpoint: string;
  apiKey: string;
  emergencyMode: boolean;
}