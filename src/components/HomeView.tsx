import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Play,
  RotateCcw,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { ALL_QUESTIONS, QUESTIONS_BY_COURSE } from '../data';
import { COURSE_MAP, COURSES } from '../data/coursesMeta';
import {
  CourseCode,
  CourseProgressData,
  LastSessionResume,
  Question,
  QuizMode,
} from '../types';
import { OverallStats } from '../utils/analytics';

interface HomeViewProps {
  stats: OverallStats;
  progressMap: Record<CourseCode, CourseProgressData>;
  lastSession: LastSessionResume | null;
  examDateIso: string;
  largeFont: boolean;
  onStartCourse: (
    courseCode: CourseCode,
    options?: {
      mode?: QuizMode;
      startQuestionNumber?: number;
      topicFilter?: string;
      wrongOnly?: boolean;
    }
  ) => void;
  onPracticeWeakTopic: (courseCode: CourseCode, topic: string) => void;
  onResetCourse: (courseCode: CourseCode) => void;
  onOpenQuestionDirect: (question: Question) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  stats,
  progressMap,
  lastSession,
  examDateIso,
  largeFont,
  onStartCourse,
  onPracticeWeakTopic,
  onResetCourse,
  onOpenQuestionDirect,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCourseFilter, setSelectedCourseFilter] = useState<CourseCode | 'ALL'>('ALL');
  const [selectedTopicFilter, setSelectedTopicFilter] = useState<string>('ALL');
  const [confirmResetCourse, setConfirmResetCourse] = useState<CourseCode | null>(null);

  const daysRemaining = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const target = new Date(examDateIso);
    target.setHours(0, 0, 0, 0);
    const diff = Math.ceil((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    return Number.isNaN(diff) ? 30 : Math.max(0, diff);
  }, [examDateIso]);

  const availableTopics = useMemo(() => {
    if (selectedCourseFilter !== 'ALL') {
      return COURSE_MAP[selectedCourseFilter].topics;
    }
    const set = new Set<string>();
    for (const c of COURSES) {
      for (const t of c.topics) set.add(t);
    }
    return Array.from(set);
  }, [selectedCourseFilter]);

  const filteredQuestions = useMemo(() => {
    const qLower = searchQuery.trim().toLowerCase();
    const hasFilter =
      qLower.length > 0 || selectedCourseFilter !== 'ALL' || selectedTopicFilter !== 'ALL';
    if (!hasFilter) return [];

    return ALL_QUESTIONS.filter((item) => {
      if (selectedCourseFilter !== 'ALL' && item.courseCode !== selectedCourseFilter) {
        return false;
      }
      if (selectedTopicFilter !== 'ALL' && item.topic !== selectedTopicFilter) {
        return false;
      }
      if (qLower) {
        const courseTitle = COURSE_MAP[item.courseCode].title.toLowerCase();
        return (
          item.question.toLowerCase().includes(qLower) ||
          item.topic.toLowerCase().includes(qLower) ||
          item.courseCode.toLowerCase().includes(qLower) ||
          courseTitle.includes(qLower) ||
          `q${item.number}` === qLower ||
          String(item.number) === qLower
        );
      }
      return true;
    });
  }, [searchQuery, selectedCourseFilter, selectedTopicFilter]);

  const filteredCourses = useMemo(() => {
    const qLower = searchQuery.trim().toLowerCase();
    return COURSES.filter((course) => {
      if (selectedCourseFilter !== 'ALL' && course.code !== selectedCourseFilter) {
        return false;
      }
      if (selectedTopicFilter !== 'ALL' && !course.topics.includes(selectedTopicFilter)) {
        return false;
      }
      if (!qLower) return true;
      if (
        course.code.toLowerCase().includes(qLower) ||
        course.title.toLowerCase().includes(qLower) ||
        course.topics.some((t) => t.toLowerCase().includes(qLower))
      ) {
        return true;
      }
      return QUESTIONS_BY_COURSE[course.code].some((q) =>
        q.question.toLowerCase().includes(qLower)
      );
    });
  }, [searchQuery, selectedCourseFilter, selectedTopicFilter]);

  const hasActiveSearchOrFilter =
    searchQuery.trim().length > 0 ||
    selectedCourseFilter !== 'ALL' ||
    selectedTopicFilter !== 'ALL';

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:py-8">
      {/* Title & Countdown Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-wide text-[#0E7C7B] dark:text-[#38B2AC]">
            200 LEVEL 1ST SEMESTER · 800 PRACTICE QUESTIONS
          </p>
          <h1 className="font-display mt-1 text-2xl font-bold tracking-tight text-[#0F2A44] text-balance sm:text-3xl dark:text-white">
            200 Level 1st Semester - Nursing Exam Prep Dashboard
          </h1>
        </div>
        <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300 whitespace-nowrap shrink-0">
          <span className="font-mono font-semibold text-[#C99A2B] tabular-nums">
            {daysRemaining} {daysRemaining === 1 ? 'day' : 'days'}
          </span>
          <span>until target exam</span>
        </div>
      </div>

      {/* Continue Where You Left Off Banner */}
      <section className="mt-6 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5 dark:border-slate-800 dark:bg-[#111C2E]">
        {lastSession ? (
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                <span className="font-semibold text-[#C99A2B]">Continue where you left off</span>
                <span aria-hidden="true">·</span>
                <span>{lastSession.mode === 'exam' ? 'Exam Mode' : 'Practice Mode'}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">
                  Question {lastSession.questionNumber} / 100
                </span>
              </div>
              <h2 className="font-display mt-1 text-lg font-bold text-[#0F2A44] dark:text-white">
                {lastSession.courseCode} — {COURSE_MAP[lastSession.courseCode].title}
              </h2>
            </div>
            <button
              type="button"
              onClick={() =>
                onStartCourse(lastSession.courseCode, {
                  mode: lastSession.mode,
                  startQuestionNumber: lastSession.questionNumber,
                })
              }
              className="flex min-h-[46px] items-center justify-center gap-2 rounded-lg bg-[#0E7C7B] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0A6261] whitespace-nowrap shrink-0"
            >
              <Play className="h-4 w-4 fill-current" />
              <span>Resume Q{lastSession.questionNumber}</span>
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-[#C99A2B]">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Ready for your 4-week exam sprint</span>
              </div>
              <h2 className="font-display mt-1 text-lg font-bold text-[#0F2A44] dark:text-white">
                Start with ANA 203 — Embryology & Developmental Anatomy
              </h2>
              <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-300">
                All 800 questions, rationales, and progress tracking are stored locally in your browser for offline study.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onStartCourse('ANA 203', { mode: 'practice', startQuestionNumber: 1 })}
              className="flex min-h-[46px] items-center justify-center gap-2 rounded-lg bg-[#0E7C7B] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0A6261] whitespace-nowrap shrink-0"
            >
              <Play className="h-4 w-4 fill-current" />
              <span>Start ANA 203 Q1</span>
            </button>
          </div>
        )}
      </section>

      {/* Stats Row */}
      <section
        aria-label="Overall Exam Prep Statistics"
        className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5"
      >
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#111C2E]">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Total Answered
          </div>
          <div className="font-mono mt-1 text-2xl font-bold text-[#0F2A44] tabular-nums dark:text-white">
            {stats.totalAttempted}
            <span className="text-sm font-normal text-slate-400"> / {stats.totalQuestions}</span>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#111C2E]">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Total Correct
          </div>
          <div className="font-mono mt-1 text-2xl font-bold text-[#0E7C7B] tabular-nums dark:text-[#38B2AC]">
            {stats.totalCorrect}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#111C2E]">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Overall Accuracy
          </div>
          <div className="font-mono mt-1 text-2xl font-bold text-[#0F2A44] tabular-nums dark:text-white">
            {stats.overallPct}%
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#111C2E]">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Best Course
          </div>
          {stats.bestCourse ? (
            <div className="mt-1">
              <div className="font-display truncate text-base font-bold text-[#0F2A44] dark:text-white">
                {stats.bestCourse.code}
              </div>
              <div className="font-mono text-xs font-semibold text-[#0E7C7B] tabular-nums dark:text-[#38B2AC]">
                {stats.bestCourse.correctPct}% accuracy
              </div>
            </div>
          ) : (
            <div className="mt-1 text-sm text-slate-400">Not started yet</div>
          )}
        </div>

        <div className="col-span-2 rounded-xl border border-slate-200 bg-white p-4 sm:col-span-1 dark:border-slate-800 dark:bg-[#111C2E]">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Weakest Topic
          </div>
          {stats.weakestTopic ? (
            <button
              type="button"
              onClick={() =>
                onPracticeWeakTopic(
                  stats.weakestTopic!.courseCode,
                  stats.weakestTopic!.topic
                )
              }
              className="mt-1 block w-full text-left group"
            >
              <div className="truncate text-sm font-bold text-[#0F2A44] group-hover:text-[#0E7C7B] dark:text-white dark:group-hover:text-[#38B2AC]">
                {stats.weakestTopic.topic}
              </div>
              <div className="font-mono text-xs font-semibold text-rose-600 tabular-nums dark:text-rose-400">
                {stats.weakestTopic.courseCode} · {stats.weakestTopic.accuracyPct}% (Tap to drill)
              </div>
            </button>
          ) : (
            <div className="mt-1 text-sm text-slate-400">No attempts yet</div>
          )}
        </div>
      </section>

      {/* Search & Course/Topic Filter Bar (2-Tap Access to Any Question) */}
      <section className="mt-6 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#111C2E]">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="relative md:col-span-6">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by course, topic, or question keyword (e.g. brachial, G6PD, pH)..."
              aria-label="Search courses, topics, or question keywords"
              className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white py-2 pr-9 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0E7C7B] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-600"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="md:col-span-3">
            <select
              aria-label="Filter by course"
              value={selectedCourseFilter}
              onChange={(e) => {
                const val = e.target.value as CourseCode | 'ALL';
                setSelectedCourseFilter(val);
                setSelectedTopicFilter('ALL');
              }}
              className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 focus:border-[#0E7C7B] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            >
              <option value="ALL">All 8 Courses</option>
              {COURSES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.code} — {c.shortTitle}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <select
              aria-label="Filter by topic"
              value={selectedTopicFilter}
              onChange={(e) => setSelectedTopicFilter(e.target.value)}
              className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 focus:border-[#0E7C7B] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            >
              <option value="ALL">All Topics</option>
              {availableTopics.map((topic) => (
                <option key={topic} value={topic}>
                  {topic}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Direct 2-Tap Matching Questions List when searching/filtering */}
        {hasActiveSearchOrFilter && (
          <div className="mt-4 border-t border-slate-100 pt-4 dark:border-slate-800">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                Matching questions:{' '}
                <span className="font-mono text-[#0E7C7B] tabular-nums dark:text-[#38B2AC]">
                  {filteredQuestions.length}
                </span>
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCourseFilter('ALL');
                  setSelectedTopicFilter('ALL');
                }}
                className="text-xs font-semibold text-slate-500 underline hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
              >
                Clear filters
              </button>
            </div>

            {filteredQuestions.length === 0 ? (
              <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
                No questions matched your filter. Try a broader keyword such as "ATP", "nerve", or "pH".
              </p>
            ) : (
              <div className="mt-3 max-h-72 space-y-2 overflow-y-auto pr-1">
                {filteredQuestions.slice(0, 40).map((q) => {
                  const ans = progressMap[q.courseCode]?.answers[q.id];
                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => onOpenQuestionDirect(q)}
                      className="flex min-h-[48px] w-full items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50/60 px-3.5 py-2.5 text-left transition-colors hover:border-[#0E7C7B] hover:bg-white dark:border-slate-800 dark:bg-slate-900/60 dark:hover:border-[#38B2AC] dark:hover:bg-slate-900"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                          <span className="font-mono font-semibold text-[#0F2A44] dark:text-slate-200">
                            {q.courseCode} · Q{q.number}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="truncate">{q.topic}</span>
                          {ans && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span
                                className={`font-semibold ${
                                  ans.isCorrect
                                    ? 'text-emerald-600 dark:text-emerald-400'
                                    : 'text-rose-600 dark:text-rose-400'
                                }`}
                              >
                                {ans.isCorrect ? 'Answered Correct' : 'Answered Wrong'}
                              </span>
                            </>
                          )}
                        </div>
                        <p
                          className={`mt-1 line-clamp-1 font-medium text-slate-800 dark:text-slate-100 ${
                            largeFont ? 'text-base' : 'text-sm'
                          }`}
                        >
                          {q.question}
                        </p>
                      </div>
                      <ArrowRight className="h-4 w-4 shrink-0 text-[#0E7C7B] dark:text-[#38B2AC]" />
                    </button>
                  );
                })}
                {filteredQuestions.length > 40 && (
                  <p className="pt-1 text-center text-xs text-slate-500 dark:text-slate-400">
                    Showing first 40 of {filteredQuestions.length} matches. Narrow your search to see specific items.
                  </p>
                )}
              </div>
            )}
          </div>
        )}
      </section>

      {/* 8 Course Cards Grid */}
      <section className="mt-7" aria-label="Courses">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-[#0F2A44] dark:text-white">
            All Semester Courses ({filteredCourses.length})
          </h2>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Pass benchmark: 70%
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-4">
          {filteredCourses.map((course) => {
            const cStat = stats.courseStats.find((s) => s.code === course.code)!;
            const isInProgress = cStat.attempted > 0 && cStat.attempted < cStat.totalQuestions;
            const isResetConfirming = confirmResetCourse === course.code;

            return (
              <article
                key={course.code}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 transition-colors hover:border-slate-300 dark:border-slate-800 dark:bg-[#111C2E] dark:hover:border-slate-700"
              >
                <div>
                  {/* Quiet unboxed metadata kicker */}
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-mono font-semibold text-[#0F2A44] dark:text-slate-200">
                      {course.code}
                    </span>
                    <span className="font-mono tabular-nums">100 MCQs</span>
                  </div>

                  <h3
                    className={`font-display mt-1.5 font-bold leading-snug text-[#0F2A44] dark:text-white ${
                      largeFont ? 'text-lg' : 'text-base'
                    }`}
                  >
                    {course.title}
                  </h3>

                  {/* Progress Bar */}
                  <div className="mt-4">
                    <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-300">
                      <span className="font-mono tabular-nums">
                        {cStat.attempted} / {cStat.totalQuestions} attempted
                      </span>
                      <span className="font-mono font-semibold text-[#0E7C7B] tabular-nums dark:text-[#38B2AC]">
                        {cStat.progressPct}%
                      </span>
                    </div>
                    <div
                      className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"
                      role="progressbar"
                      aria-valuenow={cStat.progressPct}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-label={`${course.code} completion progress`}
                    >
                      <div
                        className="h-full rounded-full bg-[#0E7C7B] transition-all duration-300 dark:bg-[#38B2AC]"
                        style={{ width: `${cStat.progressPct}%` }}
                      />
                    </div>
                  </div>

                  {/* Accuracy & Wrong count as clean unboxed text */}
                  <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-mono tabular-nums">
                      Score:{' '}
                      <strong
                        className={
                          cStat.attempted === 0
                            ? 'text-slate-500 dark:text-slate-400'
                            : cStat.correctPct >= 70
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-[#C99A2B]'
                        }
                      >
                        {cStat.attempted > 0 ? `${cStat.correctPct}%` : '—'}
                      </strong>
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      Wrong: <strong className="text-slate-700 dark:text-slate-200">{cStat.wrong}</strong>
                    </span>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="mt-5 space-y-2 border-t border-slate-100 pt-4 dark:border-slate-800">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        onStartCourse(course.code, {
                          mode: 'practice',
                          startQuestionNumber: isInProgress
                            ? cStat.lastQuestionNumber
                            : 1,
                        })
                      }
                      className="flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#0E7C7B] px-3 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#0A6261] whitespace-nowrap"
                    >
                      <BookOpen className="h-4 w-4" />
                      <span>
                        {cStat.attempted === 0
                          ? 'Start'
                          : isInProgress
                          ? `Continue Q${cStat.lastQuestionNumber}`
                          : 'Practice Again'}
                      </span>
                    </button>

                    {cStat.attempted > 0 && !isResetConfirming && (
                      <button
                        type="button"
                        onClick={() => setConfirmResetCourse(course.code)}
                        aria-label={`Reset progress for ${course.code}`}
                        title={`Reset ${course.code} progress`}
                        className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition-colors hover:border-rose-300 hover:bg-rose-50 hover:text-rose-600 dark:border-slate-700 dark:text-slate-400 dark:hover:border-rose-800 dark:hover:bg-rose-950/50 dark:hover:text-rose-400"
                      >
                        <RotateCcw className="h-4 w-4" />
                      </button>
                    )}
                  </div>

                  {cStat.wrong > 0 && (
                    <button
                      type="button"
                      onClick={() =>
                        onStartCourse(course.code, {
                          mode: 'practice',
                          wrongOnly: true,
                        })
                      }
                      className="flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-lg border border-[#C99A2B]/50 bg-[#C99A2B]/10 px-3 py-1.5 text-xs font-semibold text-[#8A6612] transition-colors hover:bg-[#C99A2B]/20 dark:text-[#E5B84B]"
                    >
                      <span>Review Wrong ({cStat.wrong})</span>
                    </button>
                  )}

                  {isResetConfirming && (
                    <div className="rounded-lg border border-rose-200 bg-rose-50 p-2.5 dark:border-rose-900/60 dark:bg-rose-950/40">
                      <p className="text-xs font-medium text-rose-800 dark:text-rose-200">
                        Reset {course.code} progress?
                      </p>
                      <div className="mt-2 flex gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            onResetCourse(course.code);
                            setConfirmResetCourse(null);
                          }}
                          className="min-h-[36px] flex-1 rounded bg-rose-600 px-2 py-1 text-xs font-semibold text-white hover:bg-rose-700"
                        >
                          Reset
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmResetCourse(null)}
                          className="min-h-[36px] flex-1 rounded border border-slate-300 bg-white px-2 py-1 text-xs font-semibold text-slate-700 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
};
