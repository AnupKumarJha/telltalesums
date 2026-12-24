import type { Lang } from './types.ts';

/** Something wrong with what was typed or opened, said so that a teacher can put it right. */
export interface Problem {
  /** Stable, for example "bottom-larger". */
  code: string;
  words: Record<Lang, string>;
}

/** Thrown when a file, table or list cannot be used at all. `problem.words` holds both languages. */
export class ProblemError extends Error {
  readonly problem: Problem;
  constructor(problem: Problem) {
    super(problem.words.en);
    this.name = 'ProblemError';
    this.problem = problem;
  }
}

export const problem = (code: string, en: string, hi: string): Problem => ({ code, words: { en, hi } });

export const isProblem = (value: unknown): value is Problem =>
  typeof value === 'object' && value !== null && 'code' in value && 'words' in value;
