import type { AfoqtAttempt, Flight, GradeTerm, ISODate, Milestone, PracticeResult, Settings } from '../types';
import { addDaysISO, addYearsISO, todayISO } from './dates';

/* ---------------- Flight hours ---------------- */

export interface FlightTotals {
  total: number;
  dual: number;
  solo: number;
  pic: number;
  crossCountry: number;
  night: number;
  simulatedInstrument: number;
  landings: number;
}

const round1 = (n: number) => Math.round(n * 10) / 10;

export function flightTotals(flights: Flight[]): FlightTotals {
  const t: FlightTotals = {
    total: 0,
    dual: 0,
    solo: 0,
    pic: 0,
    crossCountry: 0,
    night: 0,
    simulatedInstrument: 0,
    landings: 0,
  };
  for (const f of flights) {
    t.total += f.totalHours;
    t[f.role] += f.totalHours;
    t.crossCountry += f.crossCountryHours ?? 0;
    t.night += f.nightHours ?? 0;
    t.simulatedInstrument += f.simulatedInstrumentHours ?? 0;
    t.landings += f.dayLandings ?? 0;
  }
  (Object.keys(t) as (keyof FlightTotals)[]).forEach((k) => (t[k] = round1(t[k])));
  return t;
}

/** Only real aircraft time is logged here; PCSM credits hours up to the cap. */
export function pcsmEligibleHours(totalHours: number, cap: number): number {
  if (!Number.isFinite(totalHours) || totalHours <= 0) return 0;
  return round1(Math.min(totalHours, Math.max(0, cap)));
}

/* ---------------- AFOQT ---------------- */

export const AFOQT_COMPOSITES = [
  'pilot',
  'csoNav',
  'abm',
  'academicAptitude',
  'verbal',
  'quantitative',
] as const;
export type AfoqtComposite = (typeof AFOQT_COMPOSITES)[number];

export const COMPOSITE_LABELS: Record<AfoqtComposite, string> = {
  pilot: 'Pilot',
  csoNav: 'CSO/Nav',
  abm: 'ABM',
  academicAptitude: 'Academic Aptitude',
  verbal: 'Verbal',
  quantitative: 'Quantitative',
};

export const AFOQT_MINIMUMS: Partial<Record<AfoqtComposite, number>> = {
  pilot: 25,
  verbal: 15,
  quantitative: 10,
};

export type SuperScore = Partial<Record<AfoqtComposite, number>>;

/** Best value of each composite across OFFICIAL attempts. Practice attempts never count. */
export function superScore(attempts: AfoqtAttempt[]): SuperScore {
  const out: SuperScore = {};
  for (const a of attempts) {
    if (!a.official) continue;
    for (const c of AFOQT_COMPOSITES) {
      const v = a[c];
      if (typeof v === 'number' && (out[c] === undefined || v > (out[c] as number))) out[c] = v;
    }
  }
  return out;
}

export interface MinimumFlag {
  composite: AfoqtComposite;
  value: number;
  minimum: number;
}

/** Composites below the minimums to compete for a rated board (Pilot 25, Verbal 15, Quantitative 10). */
export function minimumFlags(scores: SuperScore | AfoqtAttempt): MinimumFlag[] {
  const flags: MinimumFlag[] = [];
  for (const [c, min] of Object.entries(AFOQT_MINIMUMS) as [AfoqtComposite, number][]) {
    const v = scores[c];
    if (typeof v === 'number' && v < min) flags.push({ composite: c, value: v, minimum: min });
  }
  return flags;
}

/** Earliest retest date: the latest official attempt plus the configured wait. */
export function nextRetestDate(attempts: AfoqtAttempt[], waitDays: number): ISODate | null {
  const official = attempts
    .filter((a) => a.official)
    .map((a) => a.date)
    .sort();
  if (official.length === 0) return null;
  return addDaysISO(official[official.length - 1], waitDays);
}

/* ---------------- GPA ---------------- */

/** Credit-hour weighted cumulative GPA. */
export function cumulativeGpa(terms: GradeTerm[]): number | null {
  let points = 0;
  let hours = 0;
  for (const t of terms) {
    if (t.creditHours > 0) {
      points += t.gpaTerm * t.creditHours;
      hours += t.creditHours;
    }
  }
  if (hours === 0) return null;
  return Math.round((points / hours) * 1000) / 1000;
}

/* ---------------- Fitness ---------------- */

export function pacePerMileSeconds(totalSeconds: number, miles = 2): number {
  return totalSeconds / miles;
}

export function formatClock(totalSeconds: number | undefined): string {
  if (totalSeconds === undefined || !Number.isFinite(totalSeconds)) return '—';
  const s = Math.round(totalSeconds);
  const m = Math.floor(s / 60);
  return `${m}:${String(s % 60).padStart(2, '0')}`;
}

/** Parse 'mm:ss' (or plain seconds) into seconds. */
export function parseClock(text: string): number | undefined {
  const t = text.trim();
  if (!t) return undefined;
  const m = /^(\d+):([0-5]?\d)$/.exec(t);
  if (m) return Number(m[1]) * 60 + Number(m[2]);
  const n = Number(t);
  return Number.isFinite(n) && n > 0 ? n : undefined;
}

export function waistToHeight(waistInches?: number, heightInches?: number): number | null {
  if (!waistInches || !heightInches) return null;
  return Math.round((waistInches / heightInches) * 1000) / 1000;
}

/* ---------------- Order of Merit ---------------- */

export const OM_FACTORS = ['pcsm', 'commander', 'fieldTraining', 'pfa', 'gpa'] as const;
export type OmFactor = (typeof OM_FACTORS)[number];
export type OmWeights = Record<OmFactor, number>; // percents, must sum to 100
export type OmInputs = Record<OmFactor, number | null>; // each 0–100

export const DEFAULT_OM_WEIGHTS: OmWeights = { pcsm: 40, commander: 25, fieldTraining: 15, pfa: 10, gpa: 10 };

export const OM_LABELS: Record<OmFactor, string> = {
  pcsm: 'PCSM',
  commander: "Commander's ranking",
  fieldTraining: 'Field Training ranking',
  pfa: 'Fitness (PFA)',
  gpa: 'GPA',
};

export function weightsTotal(w: OmWeights): number {
  return OM_FACTORS.reduce((s, f) => s + (Number(w[f]) || 0), 0);
}

export function weightsValid(w: OmWeights): boolean {
  return Math.abs(weightsTotal(w) - 100) < 1e-9 && OM_FACTORS.every((f) => w[f] >= 0);
}

const clamp100 = (n: number) => Math.min(100, Math.max(0, n));

/** Weighted Order of Merit score (0–100). Throws if the weights don't sum to 100. */
export function omScore(inputs: Record<OmFactor, number>, weights: OmWeights = DEFAULT_OM_WEIGHTS): number {
  if (!weightsValid(weights)) throw new Error('Weights must sum to 100%.');
  const s = OM_FACTORS.reduce((acc, f) => acc + (weights[f] / 100) * clamp100(inputs[f]), 0);
  return Math.round(s * 10) / 10;
}

export interface OmEstimate {
  score: number;
  low: number;
  high: number;
  missing: OmFactor[];
}

/**
 * Point estimate plus a range. Known inputs carry ±`spread` points of estimation error;
 * unknown inputs use 50 for the point estimate and span 0–100 for the range.
 */
export function omEstimate(
  inputs: OmInputs,
  weights: OmWeights = DEFAULT_OM_WEIGHTS,
  spread = 5,
): OmEstimate {
  const mid: Record<OmFactor, number> = { pcsm: 50, commander: 50, fieldTraining: 50, pfa: 50, gpa: 50 };
  const lo = { ...mid };
  const hi = { ...mid };
  const missing: OmFactor[] = [];
  for (const f of OM_FACTORS) {
    const v = inputs[f];
    if (v === null || v === undefined || !Number.isFinite(v)) {
      missing.push(f);
      lo[f] = 0;
      hi[f] = 100;
    } else {
      mid[f] = clamp100(v);
      lo[f] = clamp100(v - spread);
      hi[f] = clamp100(v + spread);
    }
  }
  return { score: omScore(mid, weights), low: omScore(lo, weights), high: omScore(hi, weights), missing };
}

export function gpaToPercent(gpa: number | null | undefined): number | null {
  if (gpa === null || gpa === undefined) return null;
  return clamp100((gpa / 4) * 100);
}

/* ---------------- Milestones and the 4+1 shift ---------------- */

export const RATED_BOARD_ID = 'jr-rated-board';

export function milestoneDate(m: Milestone): ISODate | undefined {
  return m.dueDate ?? m.targetDate;
}

/**
 * With the 4+1 MEng toggle on, every milestone dated on or after the Rated Board
 * moves by exactly one year. Earlier milestones are untouched.
 */
export function applyFifthYear(milestones: Milestone[], fifthYear: boolean): Milestone[] {
  if (!fifthYear) return milestones;
  const board = milestones.find((m) => m.id === RATED_BOARD_ID);
  const pivot = board ? milestoneDate(board) : undefined;
  if (!pivot) return milestones;
  return milestones.map((m) => {
    const d = milestoneDate(m);
    if (!d || d < pivot) return m;
    return {
      ...m,
      dueDate: m.dueDate ? addYearsISO(m.dueDate, 1) : undefined,
      targetDate: m.targetDate ? addYearsISO(m.targetDate, 1) : undefined,
    };
  });
}

export const COMMISSION_ID = 'sc-commission';

/** Apply settings to milestone dates: the commission date follows Settings, then the 4+1 shift. */
export function effectiveMilestones(
  milestones: Milestone[],
  settings: Pick<Settings, 'fifthYear' | 'plannedCommission'>,
): Milestone[] {
  const withCommission = milestones.map((m) =>
    m.id === COMMISSION_ID && settings.plannedCommission
      ? { ...m, targetDate: settings.plannedCommission }
      : m,
  );
  return applyFifthYear(withCommission, settings.fifthYear);
}

export function sortByDate(milestones: Milestone[]): Milestone[] {
  return [...milestones].sort((a, b) =>
    (milestoneDate(a) ?? '9999').localeCompare(milestoneDate(b) ?? '9999'),
  );
}

export function isOverdue(m: Milestone, today: ISODate = todayISO()): boolean {
  const d = milestoneDate(m);
  return !m.done && !!d && d < today;
}

/* ---------------- Practice ---------------- */

/** Consecutive days with at least one practice set, ending today (or yesterday if today is still open). */
export function practiceStreak(results: PracticeResult[], today: ISODate = todayISO()): number {
  const days = new Set(results.map((r) => r.date));
  let cursor = days.has(today) ? today : addDaysISO(today, -1);
  let streak = 0;
  while (days.has(cursor)) {
    streak += 1;
    cursor = addDaysISO(cursor, -1);
  }
  return streak;
}
