export type CourseCode =
  | 'ANA 203'
  | 'ANA 201'
  | 'MDB 215'
  | 'MDB 219'
  | 'PYS 225'
  | 'PYS 211'
  | 'CHP 219'
  | 'MMB 201';

export type OptionKey = 'A' | 'B' | 'C' | 'D';

export interface Question {
  id: string;
  courseCode: CourseCode;
  number: number;
  topic: string;
  question: string;
  options: Record<OptionKey, string>;
  correct: OptionKey;
  explanation: string;
}

export interface CourseInfo {
  code: CourseCode;
  slug: string;
  title: string;
  shortTitle: string;
  totalQuestions: number;
  topics: string[];
  description: string;
}

export interface YouTubeVideo {
  id: string;
  courseCode: CourseCode;
  topic: string;
  title: string;
  channel: string;
  duration: string;
  url: string;
}

export interface AnswerRecord {
  selected: OptionKey;
  isCorrect: boolean;
  answeredAt: number;
}

export interface CourseProgressData {
  answers: Record<string, AnswerRecord>;
  starred: string[];
  lastQuestionNumber: number;
  lastUpdatedAt: number;
  mockScores: {
    score: number;
    total: number;
    percentage: number;
    completedAt: number;
  }[];
}

export type QuizMode = 'practice' | 'exam';

export type SessionFilterType =
  | 'all'
  | 'topic'
  | 'wrong'
  | 'starred'
  | 'week1'
  | 'week2'
  | 'weak-all';

export interface QuizSessionConfig {
  courseCode: CourseCode | 'MIXED';
  title: string;
  mode: QuizMode;
  filterType: SessionFilterType;
  topicFilter?: string;
  questionIds: string[];
  startIndex?: number;
}

export interface LastSessionResume {
  courseCode: CourseCode;
  questionNumber: number;
  mode: QuizMode;
  updatedAt: number;
}

export interface ExamResultSummary {
  courseCode: CourseCode | 'MIXED';
  sessionTitle: string;
  mode: QuizMode;
  questionIds: string[];
  answers: Record<string, OptionKey>;
  elapsedSeconds: number;
  completedAt: number;
}

export interface AppSettings {
  darkMode: boolean;
  largeFont: boolean;
  practiceTimerEnabled: boolean;
  examDateIso: string;
}

export interface StudyPlanChecks {
  [taskKey: string]: boolean;
}

export type AppTab = 'home' | 'quiz' | 'weak' | 'videos' | 'plan' | 'results';
