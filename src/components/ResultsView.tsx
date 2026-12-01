import React, { useMemo } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { QUESTION_BY_ID } from '../data';
import { COURSE_MAP } from '../data/coursesMeta';
import { CourseCode, ExamResultSummary, Question } from '../types';
import { formatTimeMMSS } from '../utils/analytics';

interface ResultsViewProps {
  result: ExamResultSummary;
  largeFont: boolean;
  onRetryWrong: (wrongIds: string[], courseCode: CourseCode | 'MIXED') => void;
  onRetakeCourse: (courseCode: CourseCode) => void;
  onPracticeTopic: (courseCode: CourseCode, topic: string) => void;
  onBackHome: () => void;
}

export const ResultsView: React.FC<ResultsViewProps> = ({
  result,
  largeFont,
  onRetryWrong,
  onRetakeCourse,
  onPracticeTopic,
  onBackHome,
}) => {
  const analysis = useMemo(() => {
    const questions = result.questionIds.map((id) => QUESTION_BY_ID[id]).filter(Boolean);
    let correctCount = 0;
    const wrongQuestions: { question: Question; chosen?: string }[] = [];
    const topicBuckets: Record<
      string,
      { courseCode: CourseCode; topic: string; total: number; correct: number }
    > = {};

    for (const q of questions) {
      const bucketKey = `${q.courseCode}::${q.topic}`;
      if (!topicBuckets[bucketKey]) {
        topicBuckets[bucketKey] = {
          courseCode: q.courseCode,
          topic: q.topic,
          total: 0,
          correct: 0,
        };
      }
      topicBuckets[bucketKey].total += 1;

      const chosen = result.answers[q.id];
      if (chosen === q.correct) {
        correctCount += 1;
        topicBuckets[bucketKey].correct += 1;
      } else {
        wrongQuestions.push({ question: q, chosen });
      }
    }

    const total = questions.length;
    const pct = total > 0 ? Math.round((correctCount / total) * 100) : 0;
    const passed = pct >= 70;

    const topics = Object.values(topicBuckets).map((b) => ({
      ...b,
      pct: b.total > 0 ? Math.round((b.correct / b.total) * 100) : 0,
    }));

    return {
      total,
      correctCount,
      pct,
      passed,
      wrongQuestions,
      topics,
    };
  }, [result]);

  const primaryCourseCode: CourseCode =
    result.courseCode === 'MIXED'
      ? analysis.wrongQuestions[0]?.question.courseCode ||
        QUESTION_BY_ID[result.questionIds[0]]?.courseCode ||
        'ANA 203'
      : result.courseCode;

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6 lg:py-8">
      {/* Score Summary Card */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-[#111C2E]">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              {result.mode === 'exam' ? 'Exam Mode Results' : 'Practice Session Results'} ·{' '}
              {result.sessionTitle}
            </p>
            <div className="mt-2 flex flex-wrap items-baseline gap-3">
              <h1 className="font-display font-mono text-4xl font-extrabold text-[#0F2A44] tabular-nums dark:text-white">
                {analysis.correctCount} / {analysis.total}
              </h1>
              <span
                className={`font-mono text-2xl font-bold tabular-nums ${
                  analysis.passed
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-rose-600 dark:text-rose-400'
                }`}
              >
                ({analysis.pct}%)
              </span>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-3">
              {analysis.passed ? (
                <span className="inline-flex items-center gap-1.5 text-sm font-bold text-emerald-700 dark:text-emerald-300">
                  <CheckCircle2 className="h-5 w-5" />
                  PASS — Above 70% exam benchmark
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-sm font-bold text-rose-700 dark:text-rose-300">
                  <XCircle className="h-5 w-5" />
                  BELOW 70% — Revise weak topics and retry missed questions
                </span>
              )}
              <span className="text-xs text-slate-500 dark:text-slate-400">
                · Time spent: <span className="font-mono tabular-nums">{formatTimeMMSS(result.elapsedSeconds)}</span>
              </span>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-6 flex flex-wrap gap-3 border-t border-slate-100 pt-5 dark:border-slate-800">
          {analysis.wrongQuestions.length > 0 && (
            <button
              type="button"
              onClick={() =>
                onRetryWrong(
                  analysis.wrongQuestions.map((w) => w.question.id),
                  result.courseCode
                )
              }
              className="flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#0E7C7B] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#0A6261]"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Retry Wrong Only ({analysis.wrongQuestions.length})</span>
            </button>
          )}

          {result.courseCode !== 'MIXED' && (
            <button
              type="button"
              onClick={() => onRetakeCourse(primaryCourseCode)}
              className="flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-[#0F2A44] transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
            >
              <span>Retake Full Course ({COURSE_MAP[primaryCourseCode].code})</span>
            </button>
          )}

          <button
            type="button"
            onClick={onBackHome}
            className="flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Home</span>
          </button>
        </div>
      </section>

      {/* Breakdown by Topic */}
      <section className="mt-6 rounded-xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-[#111C2E]">
        <h2 className="font-display text-lg font-bold text-[#0F2A44] dark:text-white">
          Breakdown by Topic
        </h2>
        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
          Topics scoring below 70% are flagged in red as Revise This.
        </p>

        <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
          {analysis.topics.map((t) => {
            const needsRevision = t.pct < 70;
            return (
              <div
                key={`${t.courseCode}-${t.topic}`}
                className="flex flex-col gap-2 py-3.5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-slate-500 dark:text-slate-400">
                      {t.courseCode}
                    </span>
                    <span className="text-sm font-semibold text-[#0F2A44] dark:text-slate-100">
                      {t.topic}
                    </span>
                    {needsRevision && (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-rose-600 dark:text-rose-400">
                        <AlertTriangle className="h-3.5 w-3.5" />
                        Revise This
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-4 sm:justify-end">
                  <div className="font-mono text-sm tabular-nums">
                    <span className="text-slate-600 dark:text-slate-300">
                      {t.correct} / {t.total}
                    </span>{' '}
                    <span
                      className={`font-bold ${
                        needsRevision
                          ? 'text-rose-600 dark:text-rose-400'
                          : 'text-emerald-600 dark:text-emerald-400'
                      }`}
                    >
                      ({t.pct}%)
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onPracticeTopic(t.courseCode, t.topic)}
                    className="min-h-[38px] rounded-lg border border-slate-200 px-3 py-1 text-xs font-semibold text-[#0E7C7B] hover:border-[#0E7C7B] hover:bg-slate-50 whitespace-nowrap dark:border-slate-700 dark:text-[#38B2AC] dark:hover:bg-slate-800"
                  >
                    Practice Topic
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Wrong Questions List */}
      <section className="mt-6 rounded-xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-[#111C2E]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-lg font-bold text-[#0F2A44] dark:text-white">
            Missed / Unanswered Questions ({analysis.wrongQuestions.length})
          </h2>
          {analysis.wrongQuestions.length > 0 && (
            <button
              type="button"
              onClick={() =>
                onRetryWrong(
                  analysis.wrongQuestions.map((w) => w.question.id),
                  result.courseCode
                )
              }
              className="text-xs font-semibold text-[#0E7C7B] underline hover:text-[#0A6261] dark:text-[#38B2AC]"
            >
              Retry Wrong Only
            </button>
          )}
        </div>

        {analysis.wrongQuestions.length === 0 ? (
          <p className="mt-4 text-sm font-medium text-emerald-700 dark:text-emerald-300">
            Perfect score! You answered every question in this session correctly.
          </p>
        ) : (
          <div className="mt-4 space-y-4">
            {analysis.wrongQuestions.map(({ question, chosen }) => (
              <div
                key={question.id}
                className="rounded-xl border border-slate-200 bg-slate-50/50 p-4 dark:border-slate-800 dark:bg-slate-900/50"
              >
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-mono font-semibold text-[#0F2A44] dark:text-slate-200">
                    {question.courseCode} · Q{question.number}
                  </span>
                  <span aria-hidden="true" className="mx-1.5">·</span>
                  <span>{question.topic}</span>
                </div>

                <p
                  className={`mt-1.5 font-semibold text-[#0F2A44] dark:text-white ${
                    largeFont ? 'text-base' : 'text-sm'
                  }`}
                >
                  {question.question}
                </p>

                <div className="mt-2.5 flex flex-col gap-1.5 text-sm">
                  <div className="text-rose-700 dark:text-rose-300">
                    <span className="font-semibold">Your answer: </span>
                    {chosen ? `${chosen}. ${question.options[chosen as 'A' | 'B' | 'C' | 'D']}` : 'Skipped / Unanswered'}
                  </div>
                  <div className="text-emerald-700 dark:text-emerald-300">
                    <span className="font-semibold">Correct answer: </span>
                    {question.correct}. {question.options[question.correct]}
                  </div>
                </div>

                <p
                  className={`mt-2.5 border-t border-slate-200 pt-2.5 text-slate-700 dark:border-slate-800 dark:text-slate-300 ${
                    largeFont ? 'text-base' : 'text-sm'
                  }`}
                >
                  <strong className="text-[#0F2A44] dark:text-white">Rationale: </strong>
                  {question.explanation}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
