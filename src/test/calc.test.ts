import {
  applyFifthYear,
  cumulativeGpa,
  DEFAULT_OM_WEIGHTS,
  minimumFlags,
  nextRetestDate,
  omEstimate,
  omScore,
  pcsmEligibleHours,
  practiceStreak,
  superScore,
  waistToHeight,
  weightsValid,
} from '../lib/calc';
import { SEED_MILESTONES } from '../content/milestones';
import { addYearsISO } from '../lib/dates';
import type { AfoqtAttempt } from '../types';

describe('4+1 MEng shift', () => {
  it('shifts only milestones from the Rated Board onward, by exactly 1 year', () => {
    const shifted = applyFifthYear(SEED_MILESTONES, true);
    const board = SEED_MILESTONES.find((m) => m.id === 'jr-rated-board')!;
    const pivot = board.targetDate!;
    SEED_MILESTONES.forEach((orig, i) => {
      const next = shifted[i];
      const d = orig.dueDate ?? orig.targetDate;
      if (d && d >= pivot) {
        if (orig.dueDate) expect(next.dueDate).toBe(addYearsISO(orig.dueDate, 1));
        if (orig.targetDate) expect(next.targetDate).toBe(addYearsISO(orig.targetDate, 1));
      } else {
        expect(next).toEqual(orig);
      }
    });
    expect(shifted.find((m) => m.id === 'jr-rated-board')!.targetDate).toBe('2031-04-01');
    expect(shifted.find((m) => m.id === 'jr-rated-app')!.targetDate).toBe('2029-10-15');
    expect(shifted.find((m) => m.id === 'sc-commission')!.targetDate).toBe('2032-05-15');
  });

  it('changes nothing when off', () => {
    expect(applyFifthYear(SEED_MILESTONES, false)).toEqual(SEED_MILESTONES);
  });
});

describe('PCSM-eligible hours', () => {
  it('caps 75 logged hours at 60 or 41', () => {
    expect(pcsmEligibleHours(75, 60)).toBe(60);
    expect(pcsmEligibleHours(75, 41)).toBe(41);
    expect(pcsmEligibleHours(12.4, 60)).toBe(12.4);
    expect(pcsmEligibleHours(0, 60)).toBe(0);
  });
});

describe('AFOQT super-score and minimums', () => {
  const attempts: AfoqtAttempt[] = [
    { id: 'a', date: '2027-11-15', official: true, pilot: 60, verbal: 40, quantitative: 70, abm: 55 },
    { id: 'b', date: '2028-03-01', official: true, pilot: 75, verbal: 35, quantitative: 65, abm: 80 },
    { id: 'c', date: '2028-07-01', official: true, pilot: 70, verbal: 50, quantitative: 68 },
    { id: 'p', date: '2028-08-01', official: false, pilot: 99, verbal: 99, quantitative: 99, abm: 99 },
  ];

  it('takes the highest official value of each composite and ignores practice', () => {
    expect(superScore(attempts)).toEqual({ pilot: 75, verbal: 50, quantitative: 70, abm: 80 });
  });

  it('flags Pilot < 25, Verbal < 15 and Quantitative < 10', () => {
    const flags = minimumFlags({ pilot: 24, verbal: 14, quantitative: 9 });
    expect(flags.map((f) => f.composite).sort()).toEqual(['pilot', 'quantitative', 'verbal']);
    expect(minimumFlags({ pilot: 25, verbal: 15, quantitative: 10 })).toEqual([]);
  });

  it('computes the next retest date from the latest official attempt', () => {
    expect(nextRetestDate(attempts, 90)).toBe('2028-09-29');
    expect(nextRetestDate([], 90)).toBeNull();
  });
});

describe('Order of Merit', () => {
  it('requires weights to total 100', () => {
    expect(weightsValid(DEFAULT_OM_WEIGHTS)).toBe(true);
    expect(weightsValid({ ...DEFAULT_OM_WEIGHTS, gpa: 15 })).toBe(false);
    expect(() =>
      omScore(
        { pcsm: 80, commander: 80, fieldTraining: 80, pfa: 80, gpa: 80 },
        { ...DEFAULT_OM_WEIGHTS, gpa: 15 },
      ),
    ).toThrow();
  });

  it('returns 80 when every input is 80', () => {
    expect(omScore({ pcsm: 80, commander: 80, fieldTraining: 80, pfa: 80, gpa: 80 })).toBe(80);
  });

  it('gives a range that contains the point estimate', () => {
    const e = omEstimate({ pcsm: 70, commander: null, fieldTraining: null, pfa: 90, gpa: 87.5 });
    expect(e.low).toBeLessThanOrEqual(e.score);
    expect(e.high).toBeGreaterThanOrEqual(e.score);
    expect(e.missing).toEqual(['commander', 'fieldTraining']);
  });
});

describe('GPA and fitness math', () => {
  it('weights cumulative GPA by credit hours', () => {
    expect(
      cumulativeGpa([
        { id: '1', term: 'Fall', gpaTerm: 4.0, creditHours: 15 },
        { id: '2', term: 'Spring', gpaTerm: 3.0, creditHours: 5 },
      ]),
    ).toBe(3.75);
    expect(cumulativeGpa([])).toBeNull();
  });

  it('computes waist-to-height ratio', () => {
    expect(waistToHeight(32, 70)).toBe(0.457);
  });
});

describe('practice streak', () => {
  const mk = (date: string) => ({
    id: date,
    date,
    drill: 'math' as const,
    attempted: 10,
    correct: 8,
    avgSecondsPerItem: 20,
  });
  it('counts consecutive days ending today or yesterday', () => {
    expect(practiceStreak([mk('2026-12-03'), mk('2026-12-04'), mk('2026-12-05')], '2026-12-05')).toBe(3);
    expect(practiceStreak([mk('2026-12-03'), mk('2026-12-04')], '2026-12-05')).toBe(2);
    expect(practiceStreak([mk('2026-12-01')], '2026-12-05')).toBe(0);
  });
});
