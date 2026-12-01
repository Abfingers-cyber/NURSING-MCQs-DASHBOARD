import { CourseCode, Question } from '../types';
import { ANA203_QUESTIONS } from './courses/ana203';
import { ANA201_QUESTIONS } from './courses/ana201';
import { MDB215_QUESTIONS } from './courses/mdb215';
import { MDB219_QUESTIONS } from './courses/mdb219';
import { PYS225_QUESTIONS } from './courses/pys225';
import { PYS211_QUESTIONS } from './courses/pys211';
import { CHP219_QUESTIONS } from './courses/chp219';
import { MMB201_QUESTIONS } from './courses/mmb201';

export const QUESTIONS_BY_COURSE: Record<CourseCode, Question[]> = {
  'ANA 203': ANA203_QUESTIONS,
  'ANA 201': ANA201_QUESTIONS,
  'MDB 215': MDB215_QUESTIONS,
  'MDB 219': MDB219_QUESTIONS,
  'PYS 225': PYS225_QUESTIONS,
  'PYS 211': PYS211_QUESTIONS,
  'CHP 219': CHP219_QUESTIONS,
  'MMB 201': MMB201_QUESTIONS,
};

export const ALL_QUESTIONS: Question[] = [
  ...ANA203_QUESTIONS,
  ...ANA201_QUESTIONS,
  ...MDB215_QUESTIONS,
  ...MDB219_QUESTIONS,
  ...PYS225_QUESTIONS,
  ...PYS211_QUESTIONS,
  ...CHP219_QUESTIONS,
  ...MMB201_QUESTIONS,
];

export const QUESTION_BY_ID: Record<string, Question> = ALL_QUESTIONS.reduce(
  (acc, q) => {
    acc[q.id] = q;
    return acc;
  },
  {} as Record<string, Question>
);
