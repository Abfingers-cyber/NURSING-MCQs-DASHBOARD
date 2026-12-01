import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eye,
  Flag,
  Grid,
  SkipForward,
  Star,
  X,
  XCircle,
} from 'lucide-react';
import { QUESTIONS_BY_COURSE, QUESTION_BY_ID } from '../data';
import { COURSE_MAP, COURSES } from '../data/coursesMeta';
import {
  CourseCode,
  CourseProgressData,
  ExamResultSummary,
  OptionKey,
  QuizMode,
  QuizSessionConfig,
} from '../types';
import { formatTimeMMSS } from '../utils/analytics';

interface QuizViewProps {
  session: QuizSessionConfig;
  progressMap: Record<CourseCode, CourseProgressData>;
  largeFont: boolean;
  practiceTimerEnabled: boolean;
  onTogglePracticeTimer: () => void;
  onSwitchCourse: (courseCode: CourseCode, mode: QuizMode) => void;
  onSwitchTopic: (topic: string) => void;
  onSwitchMode: (mode: QuizMode) => void;
  onRecordAnswer: (courseCode: CourseCode, questionId: string, questionNumber: number, selected: OptionKey, isCorrect: boolean) => void;
  onToggleStar: (courseCode: CourseCode, questionId: string) => void;
  onUpdateLastQuestion: (courseCode: CourseCode, questionNumber: number, mode: QuizMode) => void;
  onFinishSession: (summary: ExamResultSummary) => void;
  onBackHome: () => void;
}

const OPTION_KEYS: OptionKey[] = ['A', 'B', 'C', 'D'];

export const QuizView: React.FC<QuizViewProps> = ({
  session,
  progressMap,
  largeFont,
  practiceTimerEnabled,
  onTogglePracticeTimer,
  onSwitchCourse,
  onSwitchTopic,
  onSwitchMode,
  onRecordAnswer,
  onToggleStar,
  onUpdateLastQuestion,
  onFinishSession,
  onBackHome,
}) => {
  const [currentIndex, setCurrentIndex] = useState<number>(session.startIndex || 0);
  const [practiceSelections, setPracticeSelections] = useState<Record<string, OptionKey>>({});
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const [examSelections, setExamSelections] = useState<Record<string, OptionKey>>({});
  const [showJumpGrid, setShowJumpGrid] = useState(false);

  // Timers
  const [questionSecondsLeft, setQuestionSecondsLeft] = useState(60);
  const totalExamSeconds = useMemo(
    () => (session.questionIds.length === 100 ? 100 * 60 : Math.max(60, session.questionIds.length * 60)),
    [session.questionIds.length]
  );
  const [examSecondsLeft, setExamSecondsLeft] = useState(totalExamSeconds);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  const questions = useMemo(
    () => session.questionIds.map((id) => QUESTION_BY_ID[id]).filter(Boolean),
    [session.questionIds]
  );

  // Reset local session state when session changes
  useEffect(() => {
    const safeStart = Math.min(
      Math.max(0, session.startIndex || 0),
      Math.max(0, questions.length - 1)
    );
    setCurrentIndex(safeStart);
    setPracticeSelections({});
    setRevealedIds({});
    setExamSelections({});
    setQuestionSecondsLeft(60);
    setExamSecondsLeft(totalExamSeconds);
    setElapsedSeconds(0);
    setShowJumpGrid(false);
  }, [session, questions.length, totalExamSeconds]);

  const currentQuestion = questions[currentIndex];

  // Track last visited question for "Continue where you left off"
  useEffect(() => {
    if (currentQuestion && session.courseCode !== 'MIXED') {
      onUpdateLastQuestion(currentQuestion.courseCode, currentQuestion.number, session.mode);
    }
  }, [currentQuestion, session.courseCode, session.mode, onUpdateLastQuestion]);

  // Reset per-question timer when moving to another question in Practice Mode
  useEffect(() => {
    setQuestionSecondsLeft(60);
  }, [currentIndex, session.mode]);

  // Active countdown timer
  useEffect(() => {
    if (!currentQuestion) return;

    const timer = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);

      if (session.mode === 'practice') {
        if (practiceTimerEnabled && !revealedIds[currentQuestion.id] && !practiceSelections[currentQuestion.id]) {
          setQuestionSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
        }
      } else {
        setExamSecondsLeft((prev) => {
          if (prev <= 1) {
            return 0;
          }
          return prev - 1;
        });
      }
    }, 1000);

    return () => window.clearInterval(timer);
  }, [
    currentQuestion,
    session.mode,
    practiceTimerEnabled,
    revealedIds,
    practiceSelections,
  ]);

  // Auto-submit when Exam Mode timer reaches 0
  useEffect(() => {
    if (session.mode === 'exam' && examSecondsLeft === 0 && questions.length > 0) {
      handleSubmitSession();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [examSecondsLeft, session.mode]);

  const handleSubmitSession = () => {
    const finalAnswers: Record<string, OptionKey> =
      session.mode === 'exam' ? { ...examSelections } : { ...practiceSelections };

    if (session.mode === 'exam') {
      // Persist exam answers to course progress as well
      for (const q of questions) {
        const chosen = finalAnswers[q.id];
        if (chosen) {
          onRecordAnswer(q.courseCode, q.id, q.number, chosen, chosen === q.correct);
        }
      }
    }

    onFinishSession({
      courseCode: session.courseCode,
      sessionTitle: session.title,
      mode: session.mode,
      questionIds: session.questionIds,
      answers: finalAnswers,
      elapsedSeconds,
      completedAt: Date.now(),
    });
  };

  if (!currentQuestion) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 text-center">
        <h2 className="font-display text-xl font-bold text-[#0F2A44] dark:text-white">
          No questions in this filter
        </h2>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
          Try selecting another topic or returning to the Home dashboard.
        </p>
        <button
          type="button"
          onClick={onBackHome}
          className="mt-6 min-h-[44px] rounded-lg bg-[#0E7C7B] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0A6261]"
        >
          Back to Home
        </button>
      </div>
    );
  }

  const courseInfo = COURSE_MAP[currentQuestion.courseCode];
  const courseProgress = progressMap[currentQuestion.courseCode];
  const isStarred = courseProgress?.starred.includes(currentQuestion.id) || false;

  const selectedOption =
    session.mode === 'practice'
      ? practiceSelections[currentQuestion.id]
      : examSelections[currentQuestion.id];

  const isAnswerShown =
    session.mode === 'practice' &&
    (Boolean(practiceSelections[currentQuestion.id]) || Boolean(revealedIds[currentQuestion.id]));

  const progressPct = Math.round(((currentIndex + 1) / questions.length) * 100);
  const answeredCountInSession =
    session.mode === 'exam'
      ? Object.keys(examSelections).length
      : Object.keys(practiceSelections).length;

  const handleSelectOption = (opt: OptionKey) => {
    if (session.mode === 'practice') {
      if (isAnswerShown) return; // Lock once answered/revealed in this run
      setPracticeSelections((prev) => ({ ...prev, [currentQuestion.id]: opt }));
      setRevealedIds((prev) => ({ ...prev, [currentQuestion.id]: true }));
      onRecordAnswer(
        currentQuestion.courseCode,
        currentQuestion.id,
        currentQuestion.number,
        opt,
        opt === currentQuestion.correct
      );
    } else {
      setExamSelections((prev) => ({ ...prev, [currentQuestion.id]: opt }));
    }
  };

  const handleShowAnswer = () => {
    if (session.mode !== 'practice') return;
    setRevealedIds((prev) => ({ ...prev, [currentQuestion.id]: true }));
  };

  const goPrev = () => {
    setCurrentIndex((prev) => Math.max(0, prev - 1));
  };

  const goNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      handleSubmitSession();
    }
  };

  const handleSkip = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      // Find first unanswered question if at end
      const unansweredIdx = questions.findIndex((q) =>
        session.mode === 'exam' ? !examSelections[q.id] : !practiceSelections[q.id]
      );
      if (unansweredIdx !== -1 && unansweredIdx !== currentIndex) {
        setCurrentIndex(unansweredIdx);
      }
    }
  };

  const activeCourseCode =
    session.courseCode === 'MIXED' ? currentQuestion.courseCode : session.courseCode;

  return (
    <div className="mx-auto max-w-4xl px-4 py-5 sm:px-6 lg:py-7">
      {/* Top Quiz Header Controls */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#111C2E]">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          {/* Course & Topic Selectors */}
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:flex lg:items-center lg:gap-2.5">
            {session.courseCode !== 'MIXED' ? (
              <select
                aria-label="Select course"
                value={activeCourseCode}
                onChange={(e) => onSwitchCourse(e.target.value as CourseCode, session.mode)}
                className="min-h-[42px] rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-semibold text-[#0F2A44] focus:border-[#0E7C7B] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              >
                {COURSES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.code} — {c.shortTitle}
                  </option>
                ))}
              </select>
            ) : (
              <div className="flex min-h-[42px] items-center rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm font-semibold text-[#0F2A44] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">
                {session.title}
              </div>
            )}

            {session.courseCode !== 'MIXED' && (
              <select
                aria-label="Filter by topic"
                value={session.topicFilter || 'ALL'}
                onChange={(e) => onSwitchTopic(e.target.value)}
                className="min-h-[42px] rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-700 focus:border-[#0E7C7B] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                <option value="ALL">
                  All Topics ({QUESTIONS_BY_COURSE[activeCourseCode].length})
                </option>
                {courseInfo.topics.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            )}
          </div>

          {/* Mode Toggle + Question Counter */}
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            {/* Segmented Mode Toggle */}
            <div
              role="group"
              aria-label="Quiz mode"
              className="flex items-center rounded-lg border border-slate-200 bg-slate-100 p-1 dark:border-slate-700 dark:bg-slate-900"
            >
              <button
                type="button"
                onClick={() => onSwitchMode('practice')}
                className={`min-h-[34px] rounded-md px-3 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  session.mode === 'practice'
                    ? 'bg-white text-[#0F2A44] shadow-xs dark:bg-[#0E7C7B] dark:text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                Practice Mode
              </button>
              <button
                type="button"
                onClick={() => onSwitchMode('exam')}
                className={`min-h-[34px] rounded-md px-3 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  session.mode === 'exam'
                    ? 'bg-[#0F2A44] text-white shadow-xs dark:bg-[#C99A2B] dark:text-slate-950'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                Exam Mode
              </button>
            </div>

            {/* Clickable Question Counter to open 1-tap Jump Grid */}
            <button
              type="button"
              onClick={() => setShowJumpGrid(true)}
              className="flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 font-mono text-xs font-semibold text-[#0F2A44] tabular-nums transition-colors hover:border-[#0E7C7B] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            >
              <Grid className="h-3.5 w-3.5 text-[#0E7C7B] dark:text-[#38B2AC]" />
              <span>
                Q {currentIndex + 1} / {questions.length}
              </span>
            </button>
          </div>
        </div>

        {/* Session Subtitle + Progress Bar */}
        <div className="mt-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span>
              {session.title} · Course Q#{currentQuestion.number}
            </span>
            <span className="font-mono tabular-nums">
              {answeredCountInSession}/{questions.length} answered in session
            </span>
          </div>
          <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <div
              className="h-full rounded-full bg-[#0E7C7B] transition-all duration-200 dark:bg-[#38B2AC]"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Main Question Card */}
      <main className="mt-4 rounded-xl border border-slate-200 bg-white p-5 sm:p-7 dark:border-slate-800 dark:bg-[#111C2E]">
        {/* Unboxed Topic Tag + Star Button */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4 dark:border-slate-800">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            <span className="font-mono font-semibold text-[#0E7C7B] dark:text-[#38B2AC]">
              {currentQuestion.courseCode}
            </span>
            <span aria-hidden="true" className="mx-1.5">·</span>
            <span className="font-semibold text-slate-700 dark:text-slate-200">
              {currentQuestion.topic}
            </span>
            <span aria-hidden="true" className="mx-1.5">·</span>
            <span className="font-mono tabular-nums">Question {currentQuestion.number}</span>
          </div>

          <button
            type="button"
            onClick={() => onToggleStar(currentQuestion.courseCode, currentQuestion.id)}
            aria-pressed={isStarred}
            aria-label={isStarred ? 'Remove review star' : 'Mark for review'}
            className={`flex min-h-[40px] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              isStarred
                ? 'border-[#C99A2B] bg-[#C99A2B]/15 text-[#8A6612] dark:text-[#E5B84B]'
                : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
          >
            <Star className={`h-4 w-4 ${isStarred ? 'fill-[#C99A2B] text-[#C99A2B]' : ''}`} />
            <span>{isStarred ? 'Starred' : 'Mark Review'}</span>
          </button>
        </div>

        {/* Question Stem */}
        <h2
          className={`font-display mt-5 font-semibold leading-relaxed text-[#0F2A44] dark:text-white ${
            largeFont ? 'text-xl sm:text-2xl' : 'text-lg sm:text-xl'
          }`}
        >
          {currentQuestion.question}
        </h2>

        {/* 4 Large Tappable Option Cards */}
        <div className="mt-6 space-y-3" role="radiogroup" aria-label="Answer options">
          {OPTION_KEYS.map((key) => {
            const optionText = currentQuestion.options[key];
            const isSelected = selectedOption === key;
            const isCorrectOption = currentQuestion.correct === key;

            let cardClasses =
              'border-slate-200 bg-white hover:border-[#0E7C7B] hover:bg-slate-50/70 dark:border-slate-700 dark:bg-slate-900/50 dark:hover:border-[#38B2AC] dark:hover:bg-slate-900';
            let badgeClasses =
              'border-slate-300 bg-slate-50 text-[#0F2A44] dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200';
            let statusLabel: React.ReactNode = null;

            if (session.mode === 'exam') {
              if (isSelected) {
                cardClasses =
                  'border-[#0E7C7B] bg-[#0E7C7B]/8 ring-1 ring-[#0E7C7B] dark:border-[#38B2AC] dark:bg-[#0E7C7B]/20';
                badgeClasses = 'border-[#0E7C7B] bg-[#0E7C7B] text-white';
                statusLabel = (
                  <span className="text-xs font-semibold text-[#0E7C7B] dark:text-[#38B2AC] whitespace-nowrap">
                    Selected
                  </span>
                );
              }
            } else if (isAnswerShown) {
              if (isCorrectOption) {
                cardClasses =
                  'border-emerald-500 bg-emerald-50/90 ring-1 ring-emerald-500 dark:border-emerald-500 dark:bg-emerald-950/40';
                badgeClasses = 'border-emerald-600 bg-emerald-600 text-white';
                statusLabel = (
                  <span className="flex items-center gap-1 text-xs font-bold text-emerald-700 dark:text-emerald-300 whitespace-nowrap">
                    <CheckCircle2 className="h-4 w-4" />
                    Correct
                  </span>
                );
              } else if (isSelected && !isCorrectOption) {
                cardClasses =
                  'border-rose-500 bg-rose-50/90 ring-1 ring-rose-500 dark:border-rose-500 dark:bg-rose-950/40';
                badgeClasses = 'border-rose-600 bg-rose-600 text-white';
                statusLabel = (
                  <span className="flex items-center gap-1 text-xs font-bold text-rose-700 dark:text-rose-300 whitespace-nowrap">
                    <XCircle className="h-4 w-4" />
                    Wrong
                  </span>
                );
              } else {
                cardClasses =
                  'border-slate-200 bg-slate-50/40 opacity-75 dark:border-slate-800 dark:bg-slate-900/30';
              }
            }

            return (
              <button
                key={key}
                type="button"
                onClick={() => handleSelectOption(key)}
                disabled={isAnswerShown}
                className={`flex min-h-[58px] w-full items-center justify-between gap-3 rounded-xl border p-3.5 text-left transition-all sm:p-4 ${cardClasses}`}
              >
                <div className="flex items-start gap-3.5">
                  <span
                    className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border font-mono text-sm font-bold ${badgeClasses}`}
                  >
                    {key}
                  </span>
                  <span
                    className={`leading-snug text-slate-900 dark:text-slate-100 ${
                      largeFont ? 'text-base sm:text-lg' : 'text-sm sm:text-base'
                    }`}
                  >
                    {optionText}
                  </span>
                </div>
                {statusLabel}
              </button>
            );
          })}
        </div>

        {/* Practice Mode Immediate Feedback & Explanation */}
        {isAnswerShown && (
          <div
            role="status"
            className={`mt-6 rounded-xl border p-4 sm:p-5 ${
              selectedOption === currentQuestion.correct
                ? 'border-emerald-200 bg-emerald-50/70 dark:border-emerald-900/60 dark:bg-emerald-950/30'
                : selectedOption
                ? 'border-rose-200 bg-rose-50/70 dark:border-rose-900/60 dark:bg-rose-950/30'
                : 'border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-900/60'
            }`}
          >
            <div className="flex flex-wrap items-center gap-2">
              {selectedOption === currentQuestion.correct ? (
                <span className="flex items-center gap-1.5 text-sm font-bold text-emerald-700 dark:text-emerald-300">
                  <CheckCircle2 className="h-4 w-4" />
                  Correct! Answer is {currentQuestion.correct}
                </span>
              ) : selectedOption ? (
                <span className="flex items-center gap-1.5 text-sm font-bold text-rose-700 dark:text-rose-300">
                  <XCircle className="h-4 w-4" />
                  Incorrect (You selected {selectedOption}) · Correct Answer: {currentQuestion.correct}
                </span>
              ) : (
                <span className="flex items-center gap-1.5 text-sm font-bold text-[#0F2A44] dark:text-slate-100">
                  <Eye className="h-4 w-4 text-[#0E7C7B]" />
                  Answer Revealed: {currentQuestion.correct}
                </span>
              )}
            </div>
            <p
              className={`mt-2 leading-relaxed text-slate-700 dark:text-slate-200 ${
                largeFont ? 'text-base' : 'text-sm'
              }`}
            >
              <strong className="text-[#0F2A44] dark:text-white">Explanation: </strong>
              {currentQuestion.explanation}
            </p>
          </div>
        )}
      </main>

      {/* Navigation & Bottom Timer/Show Answer Controls */}
      <div className="mt-4 space-y-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#111C2E]">
        {/* Primary Navigation Row */}
        <div className="grid grid-cols-2 gap-2.5 sm:flex sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={goPrev}
              disabled={currentIndex === 0}
              className="flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 sm:flex-none dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <ChevronLeft className="h-4 w-4" />
              <span>Previous</span>
            </button>

            <button
              type="button"
              onClick={handleSkip}
              className="flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-200 px-3.5 py-2 text-sm font-semibold text-slate-600 transition-colors hover:bg-slate-50 sm:flex-none dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <SkipForward className="h-4 w-4" />
              <span>Skip</span>
            </button>
          </div>

          <div className="flex items-center justify-end gap-2">
            {session.mode === 'exam' && (
              <button
                type="button"
                onClick={handleSubmitSession}
                className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border border-[#C99A2B] bg-[#C99A2B]/15 px-4 py-2 text-sm font-semibold text-[#8A6612] transition-colors hover:bg-[#C99A2B]/25 whitespace-nowrap dark:text-[#E5B84B]"
              >
                <Flag className="h-4 w-4" />
                <span>Submit Exam</span>
              </button>
            )}

            <button
              type="button"
              onClick={goNext}
              className="flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#0E7C7B] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#0A6261] sm:flex-none whitespace-nowrap"
            >
              <span>
                {currentIndex === questions.length - 1 ? 'Finish & Results' : 'Next'}
              </span>
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Bottom Timer & Show Answer Row */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3 dark:border-slate-800">
          {session.mode === 'practice' ? (
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onTogglePracticeTimer}
                className="flex min-h-[40px] items-center gap-2 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <Clock className="h-4 w-4 text-[#0E7C7B] dark:text-[#38B2AC]" />
                {practiceTimerEnabled ? (
                  <span
                    className={`font-mono tabular-nums ${
                      questionSecondsLeft <= 10 ? 'text-rose-600 dark:text-rose-400' : ''
                    }`}
                  >
                    {formatTimeMMSS(questionSecondsLeft)} / Q (Tap to turn off)
                  </span>
                ) : (
                  <span>Timer Off (Tap to turn on 1 min/Q)</span>
                )}
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2 text-sm font-semibold">
              <Clock
                className={`h-4 w-4 ${
                  examSecondsLeft <= 300
                    ? 'text-rose-600 dark:text-rose-400'
                    : 'text-[#C99A2B]'
                }`}
              />
              <span
                className={`font-mono tabular-nums ${
                  examSecondsLeft <= 300
                    ? 'text-rose-600 dark:text-rose-400'
                    : 'text-[#0F2A44] dark:text-slate-100'
                }`}
              >
                Exam Time Left: {formatTimeMMSS(examSecondsLeft)}
              </span>
            </div>
          )}

          <div className="flex items-center gap-2">
            {session.mode === 'practice' && !isAnswerShown && (
              <button
                type="button"
                onClick={handleShowAnswer}
                className="flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#0F2A44]/25 px-3.5 py-1.5 text-xs font-semibold text-[#0F2A44] transition-colors hover:bg-slate-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <Eye className="h-4 w-4" />
                <span>Show Answer</span>
              </button>
            )}

            {session.mode === 'practice' && answeredCountInSession > 0 && (
              <button
                type="button"
                onClick={handleSubmitSession}
                className="flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <span>View Session Results</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Question Navigator Grid Modal (1-Tap Jump to Any Question) */}
      {showJumpGrid && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="jump-grid-title"
        >
          <div className="flex max-h-[85vh] w-full max-w-xl flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-xl dark:border-slate-800 dark:bg-[#111C2E]">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
              <div>
                <h3
                  id="jump-grid-title"
                  className="font-display text-base font-bold text-[#0F2A44] dark:text-white"
                >
                  Jump to Question ({questions.length} total)
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Tap any number to jump immediately · Gold border = Starred
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowJumpGrid(false)}
                aria-label="Close question navigator"
                className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 grid grid-cols-5 gap-2 overflow-y-auto pr-1 sm:grid-cols-10">
              {questions.map((q, idx) => {
                const isCurrent = idx === currentIndex;
                const qStarred = progressMap[q.courseCode]?.starred.includes(q.id);
                const pracAns = practiceSelections[q.id];
                const examAns = examSelections[q.id];
                const histAns = progressMap[q.courseCode]?.answers[q.id];

                let cellClass =
                  'border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300';

                if (session.mode === 'exam') {
                  if (examAns) {
                    cellClass = 'border-[#0E7C7B] bg-[#0E7C7B] text-white';
                  }
                } else {
                  const effAns = pracAns
                    ? pracAns === q.correct
                    : histAns?.isCorrect;
                  if (pracAns || histAns) {
                    cellClass = effAns
                      ? 'border-emerald-500 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                      : 'border-rose-500 bg-rose-50 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300';
                  }
                }

                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => {
                      setCurrentIndex(idx);
                      setShowJumpGrid(false);
                    }}
                    className={`relative flex min-h-[42px] items-center justify-center rounded-lg border font-mono text-xs font-bold tabular-nums transition-transform active:scale-95 ${cellClass} ${
                      isCurrent ? 'ring-2 ring-[#0F2A44] ring-offset-1 dark:ring-white' : ''
                    } ${qStarred ? 'outline-2 outline-[#C99A2B]' : ''}`}
                  >
                    {q.number}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
