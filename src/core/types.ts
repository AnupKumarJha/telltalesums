/** A subtraction, top number first: [253, 118] is 253 − 118. */
export type Sum = readonly [top: number, bottom: number];

/** How the school teaches borrowing. The right answers are the same; the wrong ones are not. */
export type Way = 'regrouping' | 'equal-additions';

export type Digits = 2 | 3 | 4;
export type Lang = 'en' | 'hi';
export type Numerals = 'latin' | 'devanagari';

/** What was written, in Latin digits without leading zeros. null means the place was left empty. */
export type Answer = string | null;

export type MethodId = string;
export type LessonId = string;

/** The right answer to a sum, written the way answers are stored. */
export const rightAnswer = ([top, bottom]: Sum): string => String(top - bottom);

/** "253-118": how a sum is typed, and a key for looking it up. */
export const sumText = ([top, bottom]: Sum): string => `${top}-${bottom}`;
