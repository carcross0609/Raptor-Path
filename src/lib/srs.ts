import type { ISODate, VocabCard } from '../types';
import { addDaysISO } from './dates';

/** Review grades shown as buttons. SM-2 quality scale: < 3 is a miss. */
export type ReviewGrade = 'again' | 'hard' | 'good' | 'easy';

const QUALITY: Record<ReviewGrade, number> = { again: 1, hard: 3, good: 4, easy: 5 };

export const DEFAULT_EASE = 2.5;
export const MIN_EASE = 1.3;

/** SM-2 style update. Correct answers lengthen the interval; misses reset it to 1 day. */
export function reviewCard(card: VocabCard, grade: ReviewGrade, today: ISODate): VocabCard {
  const q = QUALITY[grade];
  let { ease, intervalDays, reps } = card;
  if (q < 3) {
    reps = 0;
    intervalDays = 1;
  } else {
    reps += 1;
    if (reps === 1) intervalDays = 1;
    else if (reps === 2) intervalDays = 6;
    else intervalDays = Math.max(intervalDays + 1, Math.round(intervalDays * ease));
  }
  ease = Math.max(MIN_EASE, ease + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02)));
  return {
    ...card,
    ease: Number(ease.toFixed(2)),
    intervalDays,
    reps,
    dueOn: addDaysISO(today, intervalDays),
  };
}

export function isDue(card: VocabCard, today: ISODate): boolean {
  return card.dueOn <= today;
}
