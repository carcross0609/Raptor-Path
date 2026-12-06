import Dexie, { type Table } from 'dexie';
import type {
  AfoqtAttempt,
  Fact,
  FitnessTest,
  Flight,
  GradeTerm,
  KvRecord,
  LeadershipEntry,
  MedicalItem,
  Milestone,
  PcsmRecord,
  PracticeResult,
  ReadingItem,
  RoutineLog,
  Settings,
  SimSession,
  TbasAttempt,
  VocabCard,
  WeeklyReview,
  Workout,
} from './types';

export class RaptorDb extends Dexie {
  milestones!: Table<Milestone, string>;
  facts!: Table<Fact, string>;
  afoqt!: Table<AfoqtAttempt, string>;
  tbas!: Table<TbasAttempt, string>;
  pcsm!: Table<PcsmRecord, string>;
  flights!: Table<Flight, string>;
  sims!: Table<SimSession, string>;
  fitness!: Table<FitnessTest, string>;
  workouts!: Table<Workout, string>;
  grades!: Table<GradeTerm, string>;
  leadership!: Table<LeadershipEntry, string>;
  practice!: Table<PracticeResult, string>;
  vocab!: Table<VocabCard, string>;
  reading!: Table<ReadingItem, string>;
  medical!: Table<MedicalItem, string>;
  routineLog!: Table<RoutineLog, string>;
  reviews!: Table<WeeklyReview, string>;
  kv!: Table<KvRecord, string>;

  constructor(name = 'raptor-path') {
    super(name);
    this.version(1).stores({
      milestones: 'id, phase, dueDate, targetDate, done',
      facts: 'id, module, reverifyBy',
      afoqt: 'id, date',
      tbas: 'id, date',
      pcsm: 'id, date',
      flights: 'id, date',
      sims: 'id, date, syllabusBlock',
      fitness: 'id, date',
      workouts: 'id, date',
      grades: 'id',
      leadership: 'id, date',
      practice: 'id, date, drill',
      vocab: 'id, dueOn',
      reading: 'id',
      medical: 'id',
      routineLog: 'id, date',
      reviews: 'id, weekStart',
      kv: 'key',
    });
  }
}

export const db = new RaptorDb();

/** Every table name, in export order. */
export const TABLES = [
  'milestones',
  'facts',
  'afoqt',
  'tbas',
  'pcsm',
  'flights',
  'sims',
  'fitness',
  'workouts',
  'grades',
  'leadership',
  'practice',
  'vocab',
  'reading',
  'medical',
  'routineLog',
  'reviews',
  'kv',
] as const;
export type TableName = (typeof TABLES)[number];

export const DEFAULT_SETTINGS: Settings = {
  name: 'Carson',
  collegeStart: '2027-08-23',
  plannedCommission: '2031-05-15',
  fifthYear: false,
  theme: 'dark',
  pcsmFlightHourCap: 60,
  baseballSeason: false,
  retestWaitDays: 90,
  twoMileGoalSeconds: 840,
};

export async function getKv<T>(key: string, database: RaptorDb = db): Promise<T | undefined> {
  const rec = await database.kv.get(key);
  return rec?.value as T | undefined;
}

export async function setKv<T>(key: string, value: T, database: RaptorDb = db): Promise<void> {
  await database.kv.put({ key, value });
}

export async function getSettings(database: RaptorDb = db): Promise<Settings> {
  const stored = await getKv<Partial<Settings>>('settings', database);
  return { ...DEFAULT_SETTINGS, ...(stored ?? {}) };
}

export async function updateSettings(patch: Partial<Settings>, database: RaptorDb = db): Promise<Settings> {
  const next = { ...(await getSettings(database)), ...patch };
  await setKv('settings', next, database);
  return next;
}
