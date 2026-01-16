export enum UserRole {
  STUDENT = 'Student',
  PROFESSIONAL = 'Working Professional',
  PARENT = 'Parent'
}

export interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
  isThinking?: boolean;
  structuredData?: PathwayData; // If the AI returns a JSON block for visualization
}

export interface Milestone {
  id: string;
  title: string;
  description: string;
  timeline: string;
  type: 'major' | 'minor';
  status: 'pending' | 'completed' | 'skipped';
}

export interface PathwayData {
  title: string;
  description: string;
  matchScore: number; // 0-100
  timeToGoal: string;
  estimatedCost: string;
  difficulty: 'Low' | 'Medium' | 'High';
  milestones: Milestone[];
  roiScore: number;
  marketDemand: 'Growing' | 'Stable' | 'Declining';
}

export interface UserProfile {
  name: string;
  role: UserRole;
  language: string;
  // Additional fields would be collected via chat
}