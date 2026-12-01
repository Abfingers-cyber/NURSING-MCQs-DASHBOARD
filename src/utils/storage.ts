import { COURSES } from '../data/coursesMeta';
import {
  AppSettings,
  CourseCode,
  CourseProgressData,
  LastSessionResume,
  StudyPlanChecks,
} from '../types';

const STORAGE_KEYS = {
  PROGRESS: 'nursing_200l_progress_v1',
  LAST_SESSION: 'nursing_200l_last_session_v1',
  SETTINGS: 'nursing_200l_settings_v1',
  PLAN_CHECKS: 'nursing_200l_plan_checks_v1',
};

export function createEmptyCourseProgress(): CourseProgressData {
  return {
    answers: {},
    starred: [],
    lastQuestionNumber: 1,
    lastUpdatedAt: 0,
    mockScores: [],
  };
}

export function createDefaultProgressMap(): Record<CourseCode, CourseProgressData> {
  return COURSES.reduce((acc, course) => {
    acc[course.code] = createEmptyCourseProgress();
    return acc;
  }, {} as Record<CourseCode, CourseProgressData>);
}

export function getDefaultExamDateIso(): string {
  const target = new Date();
  target.setDate(target.getDate() + 30);
  return target.toISOString().split('T')[0];
}

export function loadProgressMap(): Record<CourseCode, CourseProgressData> {
  const defaults = createDefaultProgressMap();
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.PROGRESS);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<Record<CourseCode, CourseProgressData>>;
    for (const course of COURSES) {
      if (parsed[course.code]) {
        defaults[course.code] = {
          ...createEmptyCourseProgress(),
          ...parsed[course.code],
          answers: parsed[course.code]?.answers || {},
          starred: Array.isArray(parsed[course.code]?.starred) ? parsed[course.code]!.starred : [],
          mockScores: Array.isArray(parsed[course.code]?.mockScores)
            ? parsed[course.code]!.mockScores
            : [],
        };
      }
    }
    return defaults;
  } catch {
    return defaults;
  }
}

export function saveProgressMap(map: Record<CourseCode, CourseProgressData>): void {
  try {
    localStorage.setItem(STORAGE_KEYS.PROGRESS, JSON.stringify(map));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadLastSession(): LastSessionResume | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.LAST_SESSION);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as LastSessionResume;
    if (!parsed || !parsed.courseCode) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveLastSession(session: LastSessionResume | null): void {
  try {
    if (!session) {
      localStorage.removeItem(STORAGE_KEYS.LAST_SESSION);
    } else {
      localStorage.setItem(STORAGE_KEYS.LAST_SESSION, JSON.stringify(session));
    }
  } catch {
    // Ignore
  }
}

export function loadSettings(): AppSettings {
  const defaults: AppSettings = {
    darkMode: false,
    largeFont: false,
    practiceTimerEnabled: true,
    examDateIso: getDefaultExamDateIso(),
  };
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    return {
      darkMode: typeof parsed.darkMode === 'boolean' ? parsed.darkMode : defaults.darkMode,
      largeFont: typeof parsed.largeFont === 'boolean' ? parsed.largeFont : defaults.largeFont,
      practiceTimerEnabled:
        typeof parsed.practiceTimerEnabled === 'boolean'
          ? parsed.practiceTimerEnabled
          : defaults.practiceTimerEnabled,
      examDateIso: parsed.examDateIso || defaults.examDateIso,
    };
  } catch {
    return defaults;
  }
}

export function saveSettings(settings: AppSettings): void {
  try {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  } catch {
    // Ignore
  }
}

export function loadPlanChecks(): StudyPlanChecks {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.PLAN_CHECKS);
    if (!raw) return {};
    return JSON.parse(raw) as StudyPlanChecks;
  } catch {
    return {};
  }
}

export function savePlanChecks(checks: StudyPlanChecks): void {
  try {
    localStorage.setItem(STORAGE_KEYS.PLAN_CHECKS, JSON.stringify(checks));
  } catch {
    // Ignore
  }
}
