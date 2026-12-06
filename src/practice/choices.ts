import type { Rng } from '../lib/rng';

export interface ChoiceSet {
  choices: string[];
  answerIndex: number;
}

/**
 * Build a shuffled multiple-choice set with exactly one correct answer.
 * Distractors that format identically to the answer, or to each other, are dropped
 * and replaced with nearby values so every choice is distinct.
 */
export function buildChoices(
  rng: Rng,
  correct: number,
  distractors: number[],
  fmt: (n: number) => string,
  count = 5,
  allowNegative = false,
): ChoiceSet {
  const correctText = fmt(correct);
  const seen = new Set<string>([correctText]);
  const wrong: string[] = [];
  const tryAdd = (n: number) => {
    if (wrong.length >= count - 1 || !Number.isFinite(n)) return;
    if (!allowNegative && n < 0) return;
    const t = fmt(n);
    if (seen.has(t)) return;
    seen.add(t);
    wrong.push(t);
  };
  distractors.forEach(tryAdd);
  const step = Math.abs(correct) >= 20 ? Math.max(1, Math.round(Math.abs(correct) * 0.1)) : 1;
  for (let k = 1; wrong.length < count - 1 && k < 200; k++) {
    tryAdd(correct + k * step);
    tryAdd(correct - k * step);
  }
  const all = rng.shuffle([correctText, ...wrong]);
  return { choices: all, answerIndex: all.indexOf(correctText) };
}

/** Plain-number formatting: integers as-is, decimals to at most 2 places. */
export function fmtNum(n: number): string {
  const r = Math.round(n * 100) / 100;
  return Number.isInteger(r) ? String(r) : r.toFixed(2).replace(/0+$/, '').replace(/\.$/, '');
}
