import React from 'react';
import { Check, Play, RotateCcw } from 'lucide-react';
import { QUESTIONS_BY_COURSE } from '../data';
import { COURSES } from '../data/coursesMeta';
import { CourseCode, CourseProgressData, QuizMode, StudyPlanChecks } from '../types';

interface StudyPlanViewProps {
  progressMap: Record<CourseCode, CourseProgressData>;
  planChecks: StudyPlanChecks;
  examDateIso: string;
  onTogglePlanCheck: (key: string) => void;
  onLaunchWeekTask: (
    courseCode: CourseCode,
    filter: 'week1' | 'week2' | 'wrong' | 'all',
    mode: QuizMode
  ) => void;
}

export const StudyPlanView: React.FC<StudyPlanViewProps> = ({
  progressMap,
  planChecks,
  examDateIso,
  onTogglePlanCheck,
  onLaunchWeekTask,
}) => {
  const getRangeAnswered = (courseCode: CourseCode, minNum: number, maxNum: number) => {
    const questions = QUESTIONS_BY_COURSE[courseCode];
    const answers = progressMap[courseCode]?.answers || {};
    return questions.filter(
      (q) => q.number >= minNum && q.number <= maxNum && Boolean(answers[q.id])
    ).length;
  };

  const getWrongCount = (courseCode: CourseCode) => {
    const answers = progressMap[courseCode]?.answers || {};
    return Object.values(answers).filter((a) => !a.isCorrect).length;
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:py-8">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold text-[#0E7C7B] dark:text-[#38B2AC]">
            1-MONTH STRUCTURED ROADMAP · TARGET EXAM {examDateIso}
          </p>
          <h1 className="font-display mt-1 text-2xl font-bold text-[#0F2A44] dark:text-white">
            4-Week Nursing Exam Study Plan
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Cover all 800 questions systematically across 4 weeks: 50 Qs/course in Week 1, 50 Qs/course in Week 2, targeted wrong-answer remediation in Week 3, and timed 100-minute mocks in Week 4.
          </p>
        </div>
      </div>

      <div className="mt-6 space-y-6">
        {/* WEEK 1: Q1-50 */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-[#111C2E]">
          <div className="border-b border-slate-100 pb-4 dark:border-slate-800">
            <div className="text-xs font-semibold text-[#C99A2B]">WEEK 1 · DAYS 1–7</div>
            <h2 className="font-display mt-0.5 text-lg font-bold text-[#0F2A44] dark:text-white">
              First Half Coverage: Questions 1–50 Across All 8 Courses (400 MCQs)
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Goal: Complete Q1–Q50 in Practice Mode (~1–2 courses per day) and read every explanation carefully.
            </p>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
            {COURSES.map((c) => {
              const done = getRangeAnswered(c.code, 1, 50);
              const checkKey = `w1-${c.code}`;
              const isChecked = Boolean(planChecks[checkKey]) || done === 50;
              return (
                <div
                  key={checkKey}
                  className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50/50 p-3 dark:border-slate-800 dark:bg-slate-900/50"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <button
                      type="button"
                      onClick={() => onTogglePlanCheck(checkKey)}
                      aria-label={`Mark Week 1 ${c.code} complete`}
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md border transition-colors ${
                        isChecked
                          ? 'border-[#0E7C7B] bg-[#0E7C7B] text-white'
                          : 'border-slate-300 bg-white dark:border-slate-600 dark:bg-slate-800'
                      }`}
                    >
                      {isChecked && <Check className="h-4 w-4" />}
                    </button>
                    <div className="min-w-0">
                      <div className="truncate text-sm font-bold text-[#0F2A44] dark:text-slate-100">
                        {c.code} · {c.shortTitle}
                      </div>
                      <div className="font-mono text-xs text-slate-500 tabular-nums dark:text-slate-400">
                        {done} / 50 completed
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onLaunchWeekTask(c.code, 'week1', 'practice')}
                    className="flex min-h-[38px] items-center gap-1 rounded-lg bg-[#0E7C7B] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#0A6261] whitespace-nowrap shrink-0"
                  >
                    <Play className="h-3.5 w-3.5 fill-current" />
                    <span>Q1–50</span>
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        {/* WEEK 2: Q51-100 */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-[#111C2E]">
          <div className="border-b border-slate-100 pb-4 dark:border-slate-800">
            <div className="text-xs font-semibold text-[#C99A2B]">WEEK 2 · DAYS 8–14</div>
            <h2 className="font-display mt-0.5 text-lg font-bold text-[#0F2A44] dark:text-white">
              Second Half Coverage: Questions 51–100 Across All 8 Courses (400 MCQs)
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Goal: Complete Q51–Q100 in Practice Mode and star tricky mechanisms or pathways for Week 3 review.
            </p>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
            {COURSES.map((c) => {
              const done = getRangeAnswered(c.code, 51, 100);
              const checkKey = `w2-${c.code}`;
              const isChecked = Boolean(planChecks[checkKey]) || done === 50;
              return (
                <div
                  key={checkKey}
                  className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50/50 p-3 dark:border-slate-800 dark:bg-slate-900/50"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <button
                      type="button"
                      onClick={() => onTogglePlanCheck(checkKey)}
                      aria-label={`Mark Week 2 ${c.code} complete`}
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md border transition-colors ${
                        isChecked
                          ? 'border-[#0E7C7B] bg-[#0E7C7B] text-white'
                          : 'border-slate-300 bg-white dark:border-slate-600 dark:bg-slate-800'
                      }`}
                    >
                      {isChecked && <Check className="h-4 w-4" />}
                    </button>
                    <div className="min-w-0">
                      <div className="truncate text-sm font-bold text-[#0F2A44] dark:text-slate-100">
                        {c.code} · {c.shortTitle}
                      </div>
                      <div className="font-mono text-xs text-slate-500 tabular-nums dark:text-slate-400">
                        {done} / 50 completed
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onLaunchWeekTask(c.code, 'week2', 'practice')}
                    className="flex min-h-[38px] items-center gap-1 rounded-lg bg-[#0E7C7B] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#0A6261] whitespace-nowrap shrink-0"
                  >
                    <Play className="h-3.5 w-3.5 fill-current" />
                    <span>Q51–100</span>
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        {/* WEEK 3: REDO WRONG */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-[#111C2E]">
          <div className="border-b border-slate-100 pb-4 dark:border-slate-800">
            <div className="text-xs font-semibold text-[#C99A2B]">WEEK 3 · DAYS 15–21</div>
            <h2 className="font-display mt-0.5 text-lg font-bold text-[#0F2A44] dark:text-white">
              Targeted Remediation: Redo Wrong Questions & Weak Topics (&lt;70%)
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Goal: Clear every missed question across all 8 courses and watch YouTube lectures for topics below 70%.
            </p>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
            {COURSES.map((c) => {
              const wrongCount = getWrongCount(c.code);
              const checkKey = `w3-${c.code}`;
              const isChecked = Boolean(planChecks[checkKey]);
              return (
                <div
                  key={checkKey}
                  className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50/50 p-3 dark:border-slate-800 dark:bg-slate-900/50"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <button
                      type="button"
                      onClick={() => onTogglePlanCheck(checkKey)}
                      aria-label={`Mark Week 3 ${c.code} complete`}
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md border transition-colors ${
                        isChecked
                          ? 'border-[#0E7C7B] bg-[#0E7C7B] text-white'
                          : 'border-slate-300 bg-white dark:border-slate-600 dark:bg-slate-800'
                      }`}
                    >
                      {isChecked && <Check className="h-4 w-4" />}
                    </button>
                    <div className="min-w-0">
                      <div className="truncate text-sm font-bold text-[#0F2A44] dark:text-slate-100">
                        {c.code} · {c.shortTitle}
                      </div>
                      <div className="font-mono text-xs text-slate-500 tabular-nums dark:text-slate-400">
                        {wrongCount} wrong {wrongCount === 1 ? 'question' : 'questions'} to review
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={wrongCount === 0}
                    onClick={() => onLaunchWeekTask(c.code, 'wrong', 'practice')}
                    className="flex min-h-[38px] items-center gap-1 rounded-lg border border-[#C99A2B] bg-[#C99A2B]/15 px-3 py-1.5 text-xs font-semibold text-[#8A6612] hover:bg-[#C99A2B]/25 disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap shrink-0 dark:text-[#E5B84B]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Redo Wrong</span>
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        {/* WEEK 4: FULL MOCK */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-[#111C2E]">
          <div className="border-b border-slate-100 pb-4 dark:border-slate-800">
            <div className="text-xs font-semibold text-[#C99A2B]">WEEK 4 · DAYS 22–30</div>
            <h2 className="font-display mt-0.5 text-lg font-bold text-[#0F2A44] dark:text-white">
              Full Timed Mock Exams: 100 Questions in 100 Minutes (Pass Target ≥70%)
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Goal: Complete one full Exam Mode simulation per course under real exam timing with zero hints until submission.
            </p>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
            {COURSES.map((c) => {
              const mocks = progressMap[c.code]?.mockScores || [];
              const bestMock =
                mocks.length > 0
                  ? Math.max(...mocks.map((m) => m.percentage))
                  : null;
              const checkKey = `w4-${c.code}`;
              const isChecked =
                Boolean(planChecks[checkKey]) || (bestMock !== null && bestMock >= 70);

              return (
                <div
                  key={checkKey}
                  className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50/50 p-3 dark:border-slate-800 dark:bg-slate-900/50"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <button
                      type="button"
                      onClick={() => onTogglePlanCheck(checkKey)}
                      aria-label={`Mark Week 4 ${c.code} complete`}
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md border transition-colors ${
                        isChecked
                          ? 'border-[#0E7C7B] bg-[#0E7C7B] text-white'
                          : 'border-slate-300 bg-white dark:border-slate-600 dark:bg-slate-800'
                      }`}
                    >
                      {isChecked && <Check className="h-4 w-4" />}
                    </button>
                    <div className="min-w-0">
                      <div className="truncate text-sm font-bold text-[#0F2A44] dark:text-slate-100">
                        {c.code} · {c.shortTitle}
                      </div>
                      <div className="font-mono text-xs text-slate-500 tabular-nums dark:text-slate-400">
                        {bestMock !== null
                          ? `Best mock: ${bestMock}% (${mocks.length} attempt${mocks.length > 1 ? 's' : ''})`
                          : 'No mock attempt yet'}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onLaunchWeekTask(c.code, 'all', 'exam')}
                    className="flex min-h-[38px] items-center gap-1 rounded-lg bg-[#0F2A44] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#193F64] whitespace-nowrap shrink-0 dark:bg-[#0E7C7B] dark:hover:bg-[#0A6261]"
                  >
                    <Play className="h-3.5 w-3.5 fill-current" />
                    <span>Full Mock</span>
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};
