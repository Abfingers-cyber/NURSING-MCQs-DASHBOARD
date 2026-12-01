import { useCallback, useEffect, useMemo, useState } from 'react';
import { HomeView } from './components/HomeView';
import { QuizView } from './components/QuizView';
import { ResultsView } from './components/ResultsView';
import { StudyPlanView } from './components/StudyPlanView';
import { TopNav } from './components/TopNav';
import { VideosView } from './components/VideosView';
import { WeakTopicsView } from './components/WeakTopicsView';
import { QUESTIONS_BY_COURSE } from './data';
import { COURSE_MAP } from './data/coursesMeta';
import {
  AppSettings,
  AppTab,
  CourseCode,
  CourseProgressData,
  ExamResultSummary,
  LastSessionResume,
  OptionKey,
  Question,
  QuizMode,
  QuizSessionConfig,
  StudyPlanChecks,
} from './types';
import { computeOverallStats } from './utils/analytics';
import {
  createDefaultProgressMap,
  createEmptyCourseProgress,
  loadLastSession,
  loadPlanChecks,
  loadProgressMap,
  loadSettings,
  saveLastSession,
  savePlanChecks,
  saveProgressMap,
  saveSettings,
} from './utils/storage';

export default function App() {
  const [progressMap, setProgressMap] = useState<Record<CourseCode, CourseProgressData>>(() =>
    loadProgressMap()
  );
  const [lastSession, setLastSession] = useState<LastSessionResume | null>(() =>
    loadLastSession()
  );
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());
  const [planChecks, setPlanChecks] = useState<StudyPlanChecks>(() => loadPlanChecks());
  const [activeTab, setActiveTab] = useState<AppTab>('home');
  const [isOffline, setIsOffline] = useState<boolean>(
    typeof navigator !== 'undefined' ? !navigator.onLine : false
  );

  // Active quiz session (defaults to last active course or ANA 203 if user clicks Quiz tab directly)
  const [quizSession, setQuizSession] = useState<QuizSessionConfig>(() => {
    const initialCourse: CourseCode = loadLastSession()?.courseCode || 'ANA 203';
    const questions = QUESTIONS_BY_COURSE[initialCourse];
    const lastNum = loadLastSession()?.questionNumber || 1;
    return {
      courseCode: initialCourse,
      title: `${initialCourse} — ${COURSE_MAP[initialCourse].title}`,
      mode: loadLastSession()?.mode || 'practice',
      filterType: 'all',
      questionIds: questions.map((q) => q.id),
      startIndex: Math.max(0, Math.min(questions.length - 1, lastNum - 1)),
    };
  });

  const [lastResult, setLastResult] = useState<ExamResultSummary | null>(null);

  // Sync dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (settings.darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    saveSettings(settings);
  }, [settings]);

  // Persist progressMap, lastSession, planChecks
  useEffect(() => {
    saveProgressMap(progressMap);
  }, [progressMap]);

  useEffect(() => {
    saveLastSession(lastSession);
  }, [lastSession]);

  useEffect(() => {
    savePlanChecks(planChecks);
  }, [planChecks]);

  // Monitor online/offline state
  useEffect(() => {
    const goOnline = () => setIsOffline(false);
    const goOffline = () => setIsOffline(true);
    window.addEventListener('online', goOnline);
    window.addEventListener('offline', goOffline);
    return () => {
      window.removeEventListener('online', goOnline);
      window.removeEventListener('offline', goOffline);
    };
  }, []);

  const stats = useMemo(() => computeOverallStats(progressMap), [progressMap]);

  const handleUpdateSettings = useCallback((patch: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleRecordAnswer = useCallback(
    (
      courseCode: CourseCode,
      questionId: string,
      questionNumber: number,
      selected: OptionKey,
      isCorrect: boolean
    ) => {
      setProgressMap((prev) => {
        const curr = prev[courseCode] || createEmptyCourseProgress();
        return {
          ...prev,
          [courseCode]: {
            ...curr,
            answers: {
              ...curr.answers,
              [questionId]: {
                selected,
                isCorrect,
                answeredAt: Date.now(),
              },
            },
            lastQuestionNumber: questionNumber,
            lastUpdatedAt: Date.now(),
          },
        };
      });
    },
    []
  );

  const handleToggleStar = useCallback((courseCode: CourseCode, questionId: string) => {
    setProgressMap((prev) => {
      const curr = prev[courseCode] || createEmptyCourseProgress();
      const exists = curr.starred.includes(questionId);
      const updatedStarred = exists
        ? curr.starred.filter((id) => id !== questionId)
        : [...curr.starred, questionId];
      return {
        ...prev,
        [courseCode]: {
          ...curr,
          starred: updatedStarred,
        },
      };
    });
  }, []);

  const handleUpdateLastQuestion = useCallback(
    (courseCode: CourseCode, questionNumber: number, mode: QuizMode) => {
      setLastSession({
        courseCode,
        questionNumber,
        mode,
        updatedAt: Date.now(),
      });
      setProgressMap((prev) => {
        const curr = prev[courseCode] || createEmptyCourseProgress();
        if (curr.lastQuestionNumber === questionNumber) return prev;
        return {
          ...prev,
          [courseCode]: {
            ...curr,
            lastQuestionNumber: questionNumber,
          },
        };
      });
    },
    []
  );

  const handleStartCourse = useCallback(
    (
      courseCode: CourseCode,
      options?: {
        mode?: QuizMode;
        startQuestionNumber?: number;
        topicFilter?: string;
        wrongOnly?: boolean;
      }
    ) => {
      const mode = options?.mode || 'practice';
      const allQs = QUESTIONS_BY_COURSE[courseCode];
      let targetQs = allQs;
      let filterType: QuizSessionConfig['filterType'] = 'all';
      let title = `${courseCode} — ${COURSE_MAP[courseCode].title}`;

      if (options?.wrongOnly) {
        const answers = progressMap[courseCode]?.answers || {};
        targetQs = allQs.filter((q) => answers[q.id] && !answers[q.id].isCorrect);
        filterType = 'wrong';
        title = `${courseCode} · Wrong Questions Review`;
      } else if (options?.topicFilter && options.topicFilter !== 'ALL') {
        targetQs = allQs.filter((q) => q.topic === options.topicFilter);
        filterType = 'topic';
        title = `${courseCode} · ${options.topicFilter}`;
      }

      if (targetQs.length === 0) targetQs = allQs;

      const startIdx = options?.startQuestionNumber
        ? Math.max(
            0,
            targetQs.findIndex((q) => q.number >= options.startQuestionNumber!)
          )
        : 0;

      setQuizSession({
        courseCode,
        title,
        mode,
        filterType,
        topicFilter: options?.topicFilter,
        questionIds: targetQs.map((q) => q.id),
        startIndex: startIdx === -1 ? 0 : startIdx,
      });
      setActiveTab('quiz');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [progressMap]
  );

  const handleOpenQuestionDirect = useCallback((question: Question) => {
    const allQs = QUESTIONS_BY_COURSE[question.courseCode];
    const startIdx = allQs.findIndex((q) => q.id === question.id);
    setQuizSession({
      courseCode: question.courseCode,
      title: `${question.courseCode} — ${COURSE_MAP[question.courseCode].title}`,
      mode: 'practice',
      filterType: 'all',
      questionIds: allQs.map((q) => q.id),
      startIndex: startIdx >= 0 ? startIdx : 0,
    });
    setActiveTab('quiz');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handlePracticeWeakTopic = useCallback((courseCode: CourseCode, topic: string) => {
    const topicQs = QUESTIONS_BY_COURSE[courseCode].filter((q) => q.topic === topic);
    setQuizSession({
      courseCode,
      title: `${courseCode} · ${topic}`,
      mode: 'practice',
      filterType: 'topic',
      topicFilter: topic,
      questionIds: topicQs.map((q) => q.id),
      startIndex: 0,
    });
    setActiveTab('quiz');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handlePracticeAllWeakTopics = useCallback((questionIds: string[]) => {
    setQuizSession({
      courseCode: 'MIXED',
      title: 'Weak Topics Mixed Drill (<70%)',
      mode: 'practice',
      filterType: 'weak-all',
      questionIds,
      startIndex: 0,
    });
    setActiveTab('quiz');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleLaunchWeekTask = useCallback(
    (
      courseCode: CourseCode,
      filter: 'week1' | 'week2' | 'wrong' | 'all',
      mode: QuizMode
    ) => {
      const allQs = QUESTIONS_BY_COURSE[courseCode];
      let targetQs = allQs;
      let title = `${courseCode} — ${COURSE_MAP[courseCode].title}`;

      if (filter === 'week1') {
        targetQs = allQs.filter((q) => q.number >= 1 && q.number <= 50);
        title = `${courseCode} · Week 1 (Q1–50)`;
      } else if (filter === 'week2') {
        targetQs = allQs.filter((q) => q.number >= 51 && q.number <= 100);
        title = `${courseCode} · Week 2 (Q51–100)`;
      } else if (filter === 'wrong') {
        const answers = progressMap[courseCode]?.answers || {};
        targetQs = allQs.filter((q) => answers[q.id] && !answers[q.id].isCorrect);
        title = `${courseCode} · Week 3 Redo Wrong`;
      } else if (mode === 'exam') {
        title = `${courseCode} · Week 4 Full Mock Exam`;
      }

      if (targetQs.length === 0) targetQs = allQs;

      setQuizSession({
        courseCode,
        title,
        mode,
        filterType: filter,
        questionIds: targetQs.map((q) => q.id),
        startIndex: 0,
      });
      setActiveTab('quiz');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [progressMap]
  );

  const handleSwitchCourseInQuiz = useCallback((courseCode: CourseCode, mode: QuizMode) => {
    const allQs = QUESTIONS_BY_COURSE[courseCode];
    setQuizSession({
      courseCode,
      title: `${courseCode} — ${COURSE_MAP[courseCode].title}`,
      mode,
      filterType: 'all',
      questionIds: allQs.map((q) => q.id),
      startIndex: 0,
    });
  }, []);

  const handleSwitchTopicInQuiz = useCallback(
    (topic: string) => {
      if (quizSession.courseCode === 'MIXED') return;
      const allQs = QUESTIONS_BY_COURSE[quizSession.courseCode];
      const filtered = topic === 'ALL' ? allQs : allQs.filter((q) => q.topic === topic);
      setQuizSession({
        courseCode: quizSession.courseCode,
        title:
          topic === 'ALL'
            ? `${quizSession.courseCode} — ${COURSE_MAP[quizSession.courseCode].title}`
            : `${quizSession.courseCode} · ${topic}`,
        mode: quizSession.mode,
        filterType: topic === 'ALL' ? 'all' : 'topic',
        topicFilter: topic === 'ALL' ? undefined : topic,
        questionIds: filtered.map((q) => q.id),
        startIndex: 0,
      });
    },
    [quizSession.courseCode, quizSession.mode]
  );

  const handleSwitchModeInQuiz = useCallback((mode: QuizMode) => {
    setQuizSession((prev) => ({
      ...prev,
      mode,
    }));
  }, []);

  const handleFinishSession = useCallback((summary: ExamResultSummary) => {
    if (summary.mode === 'exam' && summary.courseCode !== 'MIXED') {
      const courseCode = summary.courseCode;
      const total = summary.questionIds.length;
      const allQs = QUESTIONS_BY_COURSE[courseCode];
      const qMap = new Map(allQs.map((q) => [q.id, q]));
      let score = 0;
      for (const id of summary.questionIds) {
        const q = qMap.get(id);
        if (q && summary.answers[id] === q.correct) score += 1;
      }
      const percentage = total > 0 ? Math.round((score / total) * 100) : 0;

      setProgressMap((prev) => {
        const curr = prev[courseCode] || createEmptyCourseProgress();
        return {
          ...prev,
          [courseCode]: {
            ...curr,
            mockScores: [
              ...curr.mockScores,
              { score, total, percentage, completedAt: summary.completedAt },
            ],
          },
        };
      });
    }

    setLastResult(summary);
    setActiveTab('results');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleRetryWrong = useCallback(
    (wrongIds: string[], courseCode: CourseCode | 'MIXED') => {
      setQuizSession({
        courseCode,
        title:
          courseCode === 'MIXED'
            ? 'Retry Missed Questions'
            : `${courseCode} · Retry Wrong Only`,
        mode: 'practice',
        filterType: 'wrong',
        questionIds: wrongIds,
        startIndex: 0,
      });
      setActiveTab('quiz');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    []
  );

  const handleResetCourse = useCallback(
    (courseCode: CourseCode) => {
      setProgressMap((prev) => ({
        ...prev,
        [courseCode]: createEmptyCourseProgress(),
      }));
      if (lastSession?.courseCode === courseCode) {
        setLastSession(null);
      }
    },
    [lastSession]
  );

  const handleResetAllProgress = useCallback(() => {
    setProgressMap(createDefaultProgressMap());
    setLastSession(null);
    setPlanChecks({});
    setLastResult(null);
  }, []);

  const handleTogglePlanCheck = useCallback((key: string) => {
    setPlanChecks((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  }, []);

  return (
    <div className="min-h-screen bg-white text-slate-900 dark:bg-[#0B1320] dark:text-slate-100">
      <TopNav
        activeTab={activeTab}
        onSelectTab={(tab) => {
          setActiveTab(tab);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        settings={settings}
        onUpdateSettings={handleUpdateSettings}
        onResetAllProgress={handleResetAllProgress}
        weakTopicsCount={stats.weakTopics.length}
        isOffline={isOffline}
      />

      {activeTab === 'home' && (
        <HomeView
          stats={stats}
          progressMap={progressMap}
          lastSession={lastSession}
          examDateIso={settings.examDateIso}
          largeFont={settings.largeFont}
          onStartCourse={handleStartCourse}
          onPracticeWeakTopic={handlePracticeWeakTopic}
          onResetCourse={handleResetCourse}
          onOpenQuestionDirect={handleOpenQuestionDirect}
        />
      )}

      {activeTab === 'quiz' && (
        <QuizView
          session={quizSession}
          progressMap={progressMap}
          largeFont={settings.largeFont}
          practiceTimerEnabled={settings.practiceTimerEnabled}
          onTogglePracticeTimer={() =>
            handleUpdateSettings({
              practiceTimerEnabled: !settings.practiceTimerEnabled,
            })
          }
          onSwitchCourse={handleSwitchCourseInQuiz}
          onSwitchTopic={handleSwitchTopicInQuiz}
          onSwitchMode={handleSwitchModeInQuiz}
          onRecordAnswer={handleRecordAnswer}
          onToggleStar={handleToggleStar}
          onUpdateLastQuestion={handleUpdateLastQuestion}
          onFinishSession={handleFinishSession}
          onBackHome={() => setActiveTab('home')}
        />
      )}

      {activeTab === 'results' && lastResult && (
        <ResultsView
          result={lastResult}
          largeFont={settings.largeFont}
          onRetryWrong={handleRetryWrong}
          onRetakeCourse={(code) =>
            handleStartCourse(code, { mode: lastResult.mode, startQuestionNumber: 1 })
          }
          onPracticeTopic={handlePracticeWeakTopic}
          onBackHome={() => setActiveTab('home')}
        />
      )}

      {activeTab === 'weak' && (
        <WeakTopicsView
          stats={stats}
          largeFont={settings.largeFont}
          onPracticeTopic={handlePracticeWeakTopic}
          onPracticeAllWeakTopics={handlePracticeAllWeakTopics}
          onStartCourse={(code) => handleStartCourse(code, { mode: 'practice', startQuestionNumber: 1 })}
        />
      )}

      {activeTab === 'videos' && (
        <VideosView largeFont={settings.largeFont} isOffline={isOffline} />
      )}

      {activeTab === 'plan' && (
        <StudyPlanView
          progressMap={progressMap}
          planChecks={planChecks}
          examDateIso={settings.examDateIso}
          onTogglePlanCheck={handleTogglePlanCheck}
          onLaunchWeekTask={handleLaunchWeekTask}
        />
      )}
    </div>
  );
}
