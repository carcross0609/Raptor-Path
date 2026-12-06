import { useEffect, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, DEFAULT_SETTINGS, getKv, updateSettings } from './db';
import { todayISO } from './lib/dates';
import {
  cumulativeGpa,
  DEFAULT_OM_WEIGHTS,
  effectiveMilestones,
  gpaToPercent,
  omEstimate,
  type OmEstimate,
  type OmInputs,
  type OmWeights,
} from './lib/calc';
import type { Settings } from './types';

/** Manual estimator inputs. PCSM and GPA fall back to logged values when left empty. */
export interface OmManual {
  pcsm: number | null; // 1–99
  commander: number | null; // percentile
  fieldTraining: number | null; // percentile
  pfa: number | null; // 0–100
  gpa: number | null; // on a 4.0 scale
}

export const EMPTY_OM_MANUAL: OmManual = {
  pcsm: null,
  commander: null,
  fieldTraining: null,
  pfa: null,
  gpa: null,
};

export interface OmState {
  manual: OmManual;
  weights: OmWeights;
  loggedPcsm: number | null;
  loggedGpa: number | null;
  inputs: OmInputs; // normalized 0–100
  estimate: OmEstimate | null; // null when the weights are invalid
  setManual: (m: OmManual) => Promise<void>;
  setWeights: (w: OmWeights) => Promise<void>;
}

export function useOmState(): OmState {
  const [manual, setManual] = useKv<OmManual>('omManual', EMPTY_OM_MANUAL);
  const [weights, setWeights] = useKv<OmWeights>('omWeights', DEFAULT_OM_WEIGHTS);
  const pcsmRecords = useLiveQuery(() => db.pcsm.orderBy('date').toArray(), []);
  const grades = useLiveQuery(() => db.grades.toArray(), []);
  const loggedPcsm = pcsmRecords?.length ? pcsmRecords[pcsmRecords.length - 1].score : null;
  const loggedGpa = grades ? cumulativeGpa(grades) : null;
  const inputs: OmInputs = {
    pcsm: manual.pcsm ?? loggedPcsm,
    commander: manual.commander,
    fieldTraining: manual.fieldTraining,
    pfa: manual.pfa,
    gpa: gpaToPercent(manual.gpa ?? loggedGpa),
  };
  let estimate: OmEstimate | null = null;
  try {
    estimate = omEstimate(inputs, weights);
  } catch {
    estimate = null;
  }
  return { manual, weights, loggedPcsm, loggedGpa, inputs, estimate, setManual, setWeights };
}

export function useSettings(): [Settings, (patch: Partial<Settings>) => Promise<Settings>] {
  const stored = useLiveQuery(() => getKv<Partial<Settings>>('settings'), []);
  return [{ ...DEFAULT_SETTINGS, ...(stored ?? {}) }, updateSettings];
}

/** Re-renders every `ms` milliseconds; used by countdowns. */
export function useNow(ms = 60_000): Date {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), ms);
    return () => clearInterval(t);
  }, [ms]);
  return now;
}

export function useToday(): string {
  return todayISO(useNow(60_000));
}

/** Milestones with Settings applied (commission date, 4+1 shift). */
export function useMilestones() {
  const [settings] = useSettings();
  const raw = useLiveQuery(() => db.milestones.toArray(), []);
  return raw ? effectiveMilestones(raw, settings) : undefined;
}

export function useKv<T>(key: string, fallback: T): [T, (v: T) => Promise<void>] {
  const rec = useLiveQuery(() => db.kv.get(key), [key]);
  const value = (rec?.value as T | undefined) ?? fallback;
  return [value, (v: T) => db.kv.put({ key, value: v }).then(() => undefined)];
}
