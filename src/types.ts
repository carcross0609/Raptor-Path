export type ISODate = string; // 'YYYY-MM-DD', always local

export type Phase =
  | 'senior'
  | 'summer2027'
  | 'freshman'
  | 'sophomore'
  | 'fieldTraining'
  | 'junior'
  | 'senior-college'
  | 'postCommission';

export interface Milestone {
  id: string;
  title: string;
  phase: Phase;
  dueDate?: ISODate; // hard deadline if any
  targetDate?: ISODate; // soft target
  done: boolean;
  doneDate?: ISODate;
  notes?: string;
  sourceIds?: string[];
  critical?: boolean; // e.g., scholarship deadline
  estimate?: boolean; // post-commission dates are rough estimates
  gate?: boolean; // the Rated Board: the one highlighted gate on the timeline
}

export type Confidence = 'official' | 'university' | 'secondary';

export interface Fact {
  id: string;
  module: string; // which course module it belongs to
  statement: string; // plain-English fact
  sourceTitle: string;
  sourceUrl: string;
  verifiedOn: ISODate;
  reverifyBy: ISODate;
  confidence: Confidence;
  caveat?: string;
}

export interface AfoqtAttempt {
  id: string;
  date: ISODate;
  official: boolean; // official test vs. practice test
  pilot?: number; // percentile 1–99
  csoNav?: number;
  abm?: number;
  academicAptitude?: number;
  verbal?: number;
  quantitative?: number;
  notes?: string;
}

export interface TbasAttempt {
  id: string;
  date: ISODate;
  score?: number;
  notes?: string;
}

export interface PcsmRecord {
  id: string;
  date: ISODate;
  score: number;
  notes?: string;
} // as reported by the Air Force

export interface Flight {
  id: string;
  date: ISODate;
  aircraft: string; // e.g., 'C172S N12345'
  role: 'dual' | 'solo' | 'pic';
  instructorName?: string;
  totalHours: number; // decimal hours
  dayLandings?: number;
  nightHours?: number;
  crossCountryHours?: number;
  simulatedInstrumentHours?: number;
  lessonTopic?: string;
  selfGrade?: 1 | 2 | 3 | 4 | 5;
  fixNextTime?: string;
}

export type SyllabusBlock =
  'precision' | 'formation' | 'bfm' | 'radarBvr' | 'radio' | 'procedures' | 'instrument' | 'emergency';

export interface SimSession {
  id: string;
  date: ISODate;
  platform: string; // e.g., 'DCS', 'MSFS', 'X-Plane'
  aircraft: string;
  syllabusBlock: SyllabusBlock;
  minutes: number;
  grade: 1 | 2 | 3 | 4 | 5;
  fixNextTime: string; // required, one line
}

export interface FitnessTest {
  id: string;
  date: ISODate;
  official: boolean;
  cardioType: 'run2mi' | 'hamr';
  run2miSeconds?: number;
  hamrShuttles?: number;
  strengthType: 'pushups1min' | 'hrPushups2min';
  strengthReps?: number;
  coreType: 'situps1min' | 'reverseCrunch2min' | 'plankSeconds';
  coreReps?: number;
  plankSeconds?: number;
  waistInches?: number;
  heightInches?: number;
}

export interface Workout {
  id: string;
  date: ISODate;
  type: 'interval' | 'tempo' | 'easy' | 'strength' | 'testPractice' | 'other';
  minutes: number;
  distanceMi?: number;
  notes?: string;
}

export interface GradeTerm {
  id: string;
  term: string;
  gpaTerm: number;
  creditHours: number;
}

export interface LeadershipEntry {
  id: string;
  date: ISODate;
  role: string;
  whatIDid: string;
  feedback?: string;
}

export type DrillKind =
  | 'math'
  | 'tableReading'
  | 'instrumentComprehension'
  | 'blockCounting'
  | 'vocab'
  | 'aviationInfo'
  | 'orientation';

export interface PracticeResult {
  id: string;
  date: ISODate;
  drill: DrillKind;
  attempted: number;
  correct: number;
  avgSecondsPerItem: number;
  mode?: 'learn' | 'drill' | 'sprint';
  seed?: number;
}

export interface VocabCard {
  id: string;
  word: string;
  definition: string;
  example?: string;
  ease: number;
  intervalDays: number;
  dueOn: ISODate;
  reps: number;
  custom?: boolean;
}

export interface ReadingItem {
  id: string;
  title: string;
  author?: string;
  url?: string;
  status: 'notStarted' | 'reading' | 'done';
  notes?: string;
}

export type TrackerStatus = 'notStarted' | 'scheduled' | 'done';

export interface MedicalItem {
  id: string;
  title: string;
  done: boolean;
  date?: ISODate;
  notes?: string;
  kind?: 'check' | 'reminder' | 'tracker';
  status?: TrackerStatus; // only for trackers
} // checklist only, no file uploads

export interface Settings {
  name: string;
  collegeStart: ISODate; // default '2027-08-23'
  plannedCommission: ISODate; // default '2031-05-15'
  fifthYear: boolean; // 4+1 MEng toggle; shifts post-college dates by 1 year
  theme: 'dark' | 'light';
  pcsmFlightHourCap: number; // default 60; editable because sources conflict (41 vs 60)
  baseballSeason: boolean;
  retestWaitDays: number; // default 90, confirm with Det 805
  twoMileGoalSeconds?: number;
}

/** One tap on a routine block from the Dashboard "Today" card. */
export interface RoutineLog {
  id: string; // `${date}:${blockKey}`
  date: ISODate;
  blockKey: string;
  label: string;
}

export interface WeeklyReview {
  id: string;
  weekStart: ISODate; // Sunday
  weekEnd: ISODate; // Saturday
  createdOn: ISODate;
  counts: Record<string, number>;
  practiceAccuracy: number | null;
  milestonesCompleted: string[];
  fixNextWeek: string;
  nextWeekPlan: string[];
}

/** Small key/value records: settings, course progress, study notes, estimator inputs. */
export interface KvRecord {
  key: string;
  value: unknown;
}
