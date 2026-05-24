export interface TrainingStep {
  id: number;
  title: string;
  description: string;
  durationSeconds?: number;
  actionText: string;
}

export interface FAQItem {
  question: string;
  answer: string;
}

export interface Lesson {
  id: string;
  moduleId: string;
  title: string;
  shortDescription: string;
  longDescription: string;
  steps: TrainingStep[];
  troubleshooting: FAQItem[];
  difficulty: 'Легко' | 'Средне' | 'Сложно';
  estimatedMinutes: number;
  badge?: string;
}

export interface Module {
  id: string;
  title: string;
  description: string;
  lessons: Lesson[];
  iconName: string; // lucide icon identifier
}

export interface DogProfile {
  name: string;
  breed: string;
  customBreed?: string;
  ageMonths: number;
  weightKg: number;
  challenges: string[];
  dietNotes?: string;
  healthIssues?: string;
}

export interface TrainingLog {
  id: string;
  date: string; // ISO string or YYYY-MM-DD
  lessonId: string;
  lessonTitle: string;
  durationMinutes: number;
  successRate: number; // 1 to 5 stars or scale
  dogMood: 'focused' | 'energetic' | 'distracted' | 'tired';
  notes: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
}

export interface AIPersonalPlan {
  dogProfile: DogProfile;
  days: {
    day: number;
    title: string;
    focus: string;
    exercises: {
      name: string;
      steps: string[];
      duration: string;
    }[];
    tips: string[];
  }[];
  generalAdvice: string[];
  safetyWarnings: string[];
  breedRisks?: string[];
  householdTips?: string[];
  timestamp: string;
}
