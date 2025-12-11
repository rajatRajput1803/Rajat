export enum Frequency {
  DAILY = 'DAILY',
  WEEKLY = 'WEEKLY',
  WEEKDAYS = 'WEEKDAYS',
}

export enum Category {
  HEALTH = 'Health',
  PRODUCTIVITY = 'Productivity',
  MINDFULNESS = 'Mindfulness',
  LEARNING = 'Learning',
  FINANCE = 'Finance',
  OTHER = 'Other',
}

export interface Habit {
  id: string;
  title: string;
  description?: string;
  category: Category;
  frequency: Frequency;
  createdAt: string; // ISO Date string
  archived: boolean;
  streak: number;
}

export interface HabitLog {
  id: string;
  habitId: string;
  date: string; // ISO Date string (YYYY-MM-DD)
  completed: boolean;
  timestamp: number;
}

export interface AIInsight {
  type: 'motivation' | 'analysis' | 'suggestion';
  content: string;
  createdAt: number;
}
