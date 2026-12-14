export interface PhysicalTask {
  id: string;
  name: string;
  type: 'count' | 'time' | 'distance';
  benchmark: number;
  result?: number;
  score?: number;
  logic?: string;
  speedScore?: number;
  staminaScore?: number;
  strengthScore?: number;
  rpm?: number;
  speedCategory?: string;
  staminaLevel?: string;
  strengthLevel?: string;
  videoUrl?: string;
  storageProvider?: string;
  uploadDate?: string;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
}

export interface SportConfig {
  id: string;
  name: string;
  icon: string;
  imageUrl: string;
  themeColor: string;
  tasks: PhysicalTask[];
  quiz: QuizQuestion[];
}

export interface AthleteProfile {
  name: string;
  age: number;
  gender: 'Male' | 'Female' | 'Other';
  height: number;
  weight: number;
  state: string;
  district: string;
}

export interface CertificateRecord {
  id: string;
  level: 'National' | 'State' | 'Division' | 'District';
  year: number;
  event: string;
  certNumber?: string;
  authority?: string;
  verified: boolean;
  confidence?: number;
  sport: string;
}

export interface AnalysisState {
  physical: {
    tasks: Record<string, PhysicalTask>;
    totalScore: number;
  };
  mental: {
    reactionTimeScore: number;
    quizScore: number;
    totalScore: number;
  };
  certificate: {
    score: number;
    certificates: CertificateRecord[];
    verified: boolean;
  };
}

export enum TalentCategory {
  ELITE = "ELITE",
  ADVANCED = "ADVANCED",
  EMERGING = "EMERGING",
  DEVELOPMENT = "DEVELOPMENT"
}

export interface EvaluationResult {
  physicalScore: number;
  mentalScore: number;
  certificateScore: number;
  finalScore: number;
  category: TalentCategory;
}

export interface HistoryRecord {
  sportName: string;
  date: string;
  score: number;
  category: TalentCategory;
}

export interface AuthUser {
  id: string;
  name?: string;
  email: string;
}

export interface LeaderboardEntry {
  rank: number;
  userId?: string;
  username: string;
  athleteName: string;
  name: string;
  district: string;
  state: string;
  sportId?: string;
  sport: string;
  sportName?: string;
  finalScore: number;
  score: number;
  physicalScore?: number;
  mentalScore?: number;
  certificateScore?: number;
  videoUrl?: string;
  uploadDate?: string;
  hasNationalCert: boolean;
  category?: string;
}