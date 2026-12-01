import { ALL_QUESTIONS, QUESTIONS_BY_COURSE } from '../data';
import { COURSES } from '../data/coursesMeta';
import { CourseCode, CourseProgressData } from '../types';

export interface CourseStats {
  code: CourseCode;
  title: string;
  totalQuestions: number;
  attempted: number;
  correct: number;
  wrong: number;
  progressPct: number;
  correctPct: number;
  starredCount: number;
  wrongQuestionIds: string[];
  lastQuestionNumber: number;
}

export interface TopicStat {
  courseCode: CourseCode;
  courseTitle: string;
  topic: string;
  totalInCourse: number;
  attempted: number;
  correct: number;
  accuracyPct: number;
  questionIds: string[];
  wrongQuestionIds: string[];
}

export interface OverallStats {
  totalQuestions: number;
  totalAttempted: number;
  totalCorrect: number;
  overallPct: number;
  bestCourse: { code: CourseCode; title: string; correctPct: number } | null;
  weakestTopic: TopicStat | null;
  courseStats: CourseStats[];
  allTopicStats: TopicStat[];
  weakTopics: TopicStat[];
}

export function computeOverallStats(
  progressMap: Record<CourseCode, CourseProgressData>
): OverallStats {
  let totalAttempted = 0;
  let totalCorrect = 0;
  const courseStats: CourseStats[] = [];
  const allTopicStats: TopicStat[] = [];

  for (const course of COURSES) {
    const questions = QUESTIONS_BY_COURSE[course.code];
    const progress = progressMap[course.code];
    const answers = progress?.answers || {};

    let attempted = 0;
    let correct = 0;
    const wrongQuestionIds: string[] = [];

    const topicBuckets: Record<
      string,
      { totalInCourse: number; attempted: number; correct: number; questionIds: string[]; wrongQuestionIds: string[] }
    > = {};

    for (const q of questions) {
      if (!topicBuckets[q.topic]) {
        topicBuckets[q.topic] = {
          totalInCourse: 0,
          attempted: 0,
          correct: 0,
          questionIds: [],
          wrongQuestionIds: [],
        };
      }
      topicBuckets[q.topic].totalInCourse += 1;
      topicBuckets[q.topic].questionIds.push(q.id);

      const rec = answers[q.id];
      if (rec) {
        attempted += 1;
        topicBuckets[q.topic].attempted += 1;
        if (rec.isCorrect) {
          correct += 1;
          topicBuckets[q.topic].correct += 1;
        } else {
          wrongQuestionIds.push(q.id);
          topicBuckets[q.topic].wrongQuestionIds.push(q.id);
        }
      }
    }

    totalAttempted += attempted;
    totalCorrect += correct;

    const progressPct = questions.length > 0 ? Math.round((attempted / questions.length) * 100) : 0;
    const correctPct = attempted > 0 ? Math.round((correct / attempted) * 100) : 0;

    courseStats.push({
      code: course.code,
      title: course.title,
      totalQuestions: questions.length,
      attempted,
      correct,
      wrong: wrongQuestionIds.length,
      progressPct,
      correctPct,
      starredCount: progress?.starred?.length || 0,
      wrongQuestionIds,
      lastQuestionNumber: progress?.lastQuestionNumber || 1,
    });

    for (const [topic, bucket] of Object.entries(topicBuckets)) {
      const accuracyPct =
        bucket.attempted > 0 ? Math.round((bucket.correct / bucket.attempted) * 100) : 0;
      allTopicStats.push({
        courseCode: course.code,
        courseTitle: course.title,
        topic,
        totalInCourse: bucket.totalInCourse,
        attempted: bucket.attempted,
        correct: bucket.correct,
        accuracyPct,
        questionIds: bucket.questionIds,
        wrongQuestionIds: bucket.wrongQuestionIds,
      });
    }
  }

  const attemptedCourses = courseStats.filter((c) => c.attempted > 0);
  const bestCourse =
    attemptedCourses.length > 0
      ? attemptedCourses.reduce((best, curr) => {
          if (curr.correctPct > best.correctPct) return curr;
          if (curr.correctPct === best.correctPct && curr.attempted > best.attempted) return curr;
          return best;
        })
      : null;

  const weakTopics = allTopicStats
    .filter((t) => t.attempted > 0 && t.accuracyPct < 70)
    .sort((a, b) => a.accuracyPct - b.accuracyPct || b.attempted - a.attempted);

  const attemptedTopics = allTopicStats
    .filter((t) => t.attempted > 0)
    .sort((a, b) => a.accuracyPct - b.accuracyPct || b.attempted - a.attempted);

  const weakestTopic = weakTopics[0] || (attemptedTopics[0]?.accuracyPct < 100 ? attemptedTopics[0] : attemptedTopics[0] || null);

  return {
    totalQuestions: ALL_QUESTIONS.length,
    totalAttempted,
    totalCorrect,
    overallPct: totalAttempted > 0 ? Math.round((totalCorrect / totalAttempted) * 100) : 0,
    bestCourse: bestCourse
      ? { code: bestCourse.code, title: bestCourse.title, correctPct: bestCourse.correctPct }
      : null,
    weakestTopic,
    courseStats,
    allTopicStats,
    weakTopics,
  };
}

export function formatTimeMMSS(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
