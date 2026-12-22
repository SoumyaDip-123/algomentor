import type { DSAProblem } from '../types';
import { PROBLEMS_PART_1 } from './problemsPart1';
import { PROBLEMS_PART_2 } from './problemsPart2';

export const DSA_PROBLEMS: DSAProblem[] = [...PROBLEMS_PART_1, ...PROBLEMS_PART_2];

export const ALL_TOPICS = Array.from(new Set(DSA_PROBLEMS.map((p) => p.topic)));
