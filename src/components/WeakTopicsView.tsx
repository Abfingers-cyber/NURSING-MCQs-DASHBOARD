import React, { useState } from 'react';
import { AlertCircle, CheckCircle2, Play, Target } from 'lucide-react';
import { COURSES } from '../data/coursesMeta';
import { CourseCode } from '../types';
import { OverallStats } from '../utils/analytics';

interface WeakTopicsViewProps {
  stats: OverallStats;
  largeFont: boolean;
  onPracticeTopic: (courseCode: CourseCode, topic: string) => void;
  onPracticeAllWeakTopics: (questionIds: string[]) => void;
  onStartCourse: (courseCode: CourseCode) => void;
}

export const WeakTopicsView: React.FC<WeakTopicsViewProps> = ({
  stats,
  largeFont,
  onPracticeTopic,
  onPracticeAllWeakTopics,
  onStartCourse,
}) => {
  const [courseFilter, setCourseFilter] = useState<CourseCode | 'ALL'>('ALL');

  const filteredWeak = stats.weakTopics.filter(
    (t) => courseFilter === 'ALL' || t.courseCode === courseFilter
  );

  const allWeakQuestionIds = Array.from(
    new Set(filteredWeak.flatMap((t) => t.questionIds))
  );

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:py-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold text-[#C99A2B]">
            DIAGNOSTIC REMEDIATION · THRESHOLD &lt;70%
          </p>
          <h1 className="font-display mt-1 text-2xl font-bold text-[#0F2A44] dark:text-white">
            Weak Topics Across All 8 Courses
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Topics where your accuracy is currently below 70% appear here automatically.
          </p>
        </div>

        {allWeakQuestionIds.length > 0 && (
          <button
            type="button"
            onClick={() => onPracticeAllWeakTopics(allWeakQuestionIds)}
            className="flex min-h-[46px] items-center justify-center gap-2 rounded-lg bg-[#0E7C7B] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0A6261] whitespace-nowrap shrink-0"
          >
            <Play className="h-4 w-4 fill-current" />
            <span>Practice All Weak ({allWeakQuestionIds.length} Qs)</span>
          </button>
        )}
      </div>

      {/* Course Filter */}
      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <label
            htmlFor="weak-course-filter"
            className="text-xs font-semibold text-slate-600 dark:text-slate-300 whitespace-nowrap"
          >
            Filter course:
          </label>
          <select
            id="weak-course-filter"
            value={courseFilter}
            onChange={(e) => setCourseFilter(e.target.value as CourseCode | 'ALL')}
            className="min-h-[40px] rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          >
            <option value="ALL">All 8 Courses</option>
            {COURSES.map((c) => (
              <option key={c.code} value={c.code}>
                {c.code} — {c.shortTitle}
              </option>
            ))}
          </select>
        </div>

        <div className="font-mono text-xs text-slate-500 tabular-nums dark:text-slate-400">
          {filteredWeak.length} weak {filteredWeak.length === 1 ? 'topic' : 'topics'} identified
        </div>
      </div>

      {/* Weak Topics List or Empty State */}
      {filteredWeak.length === 0 ? (
        <section className="mt-6 rounded-xl border border-slate-200 bg-white p-6 text-center sm:p-10 dark:border-slate-800 dark:bg-[#111C2E]">
          {stats.totalAttempted === 0 ? (
            <>
              <Target className="mx-auto h-10 w-10 text-[#0E7C7B] dark:text-[#38B2AC]" />
              <h2 className="font-display mt-3 text-lg font-bold text-[#0F2A44] dark:text-white">
                No weak topics recorded yet
              </h2>
              <p className="mx-auto mt-1 max-w-md text-sm text-slate-600 dark:text-slate-300">
                Start practicing any course to build your diagnostic profile. Any topic where you score below 70% will automatically show up here.
              </p>
              <button
                type="button"
                onClick={() => onStartCourse('ANA 203')}
                className="mt-5 min-h-[44px] rounded-lg bg-[#0E7C7B] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0A6261]"
              >
                Start ANA 203 Practice
              </button>
            </>
          ) : (
            <>
              <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600 dark:text-emerald-400" />
              <h2 className="font-display mt-3 text-lg font-bold text-[#0F2A44] dark:text-white">
                All attempted topics are at 70% or higher
              </h2>
              <p className="mx-auto mt-1 max-w-md text-sm text-slate-600 dark:text-slate-300">
                Great progress across {stats.totalAttempted} answered questions ({stats.overallPct}% overall). Keep completing remaining topics to stay exam-ready.
              </p>
            </>
          )}
        </section>
      ) : (
        <div className="mt-5 space-y-3">
          {filteredWeak.map((item) => (
            <div
              key={`${item.courseCode}-${item.topic}`}
              className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5 dark:border-slate-800 dark:bg-[#111C2E]"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-mono font-semibold text-[#0F2A44] dark:text-slate-200">
                    {item.courseCode}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{item.courseTitle}</span>
                </div>

                <h3
                  className={`font-display mt-1 font-bold text-[#0F2A44] dark:text-white ${
                    largeFont ? 'text-lg' : 'text-base'
                  }`}
                >
                  {item.topic}
                </h3>

                <div className="mt-2 flex flex-wrap items-center gap-3 text-xs">
                  <span className="inline-flex items-center gap-1 font-bold text-rose-600 dark:text-rose-400">
                    <AlertCircle className="h-3.5 w-3.5" />
                    Revise This
                  </span>
                  <span className="font-mono text-slate-600 tabular-nums dark:text-slate-300">
                    {item.correct} / {item.attempted} correct ({item.accuracyPct}%)
                  </span>
                  <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">·</span>
                  <span className="font-mono text-slate-500 tabular-nums dark:text-slate-400">
                    {item.totalInCourse} total questions in topic
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onPracticeTopic(item.courseCode, item.topic)}
                className="flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#0E7C7B] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#0A6261] whitespace-nowrap shrink-0"
              >
                <Play className="h-4 w-4 fill-current" />
                <span>Practice Topic ({item.totalInCourse})</span>
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
