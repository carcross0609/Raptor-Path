/**
 * Health: the daily schedule, training week, fuel and rules.
 * Built around school 8:00–3:45 with about an hour of driving each way.
 */

export type DayKind = 'school' | 'sat' | 'sun';
export type BlockTag = 'Sleep' | 'Train' | 'Fuel' | 'Commute' | 'School' | 'Study' | 'Plan' | 'Free';

export interface ScheduleBlock {
  /** Minutes after midnight. */
  at: number;
  title: string;
  detail: string;
  tag: BlockTag;
}

const t = (h: number, m = 0) => h * 60 + m;

const SCHOOL_DAY: ScheduleBlock[] = [
  {
    at: t(5, 45),
    title: 'Wake up',
    detail: 'Water first, then make the bed. Bag and clothes were set out last night.',
    tag: 'Sleep',
  },
  {
    at: t(6),
    title: 'Morning session, 25 min',
    detail: 'Easy run, push-up ladder or mobility. The training week says which.',
    tag: 'Train',
  },
  {
    at: t(6, 30),
    title: 'Shower and breakfast',
    detail: 'Protein, a carb and fruit. This has to last until lunch.',
    tag: 'Fuel',
  },
  {
    at: t(7),
    title: 'Drive to school',
    detail:
      'If you drive: audio only, like ground school lessons or AFOQT word lists. If you ride: flashcards.',
    tag: 'Commute',
  },
  {
    at: t(8),
    title: 'School',
    detail: 'Eat a full lunch, not just a snack. Refill your water at lunch and again in the afternoon.',
    tag: 'School',
  },
  {
    at: t(15, 45),
    title: 'Drive home',
    detail: 'Eat the snack you packed: yogurt or a sandwich, plus fruit.',
    tag: 'Commute',
  },
  {
    at: t(16, 45),
    title: 'Reset, 15 min',
    detail: 'Change, drink water, check tonight’s plan. Phone face down.',
    tag: 'Plan',
  },
  {
    at: t(17),
    title: 'Main training, 60 min',
    detail: 'Strength or running, per the training week. Warm up for 10 minutes first.',
    tag: 'Train',
  },
  {
    at: t(18),
    title: 'Shower and dinner',
    detail: 'Within about an hour of training: protein, rice or potatoes, vegetables.',
    tag: 'Fuel',
  },
  {
    at: t(19),
    title: 'Homework, 75 min',
    detail: 'Phone in another room. GPA is part of your Rated Board score.',
    tag: 'Study',
  },
  {
    at: t(20, 15),
    title: 'Study block, 30 min',
    detail: 'Today’s routine blocks from the Dashboard: an AFOQT drill, vocabulary or reading.',
    tag: 'Study',
  },
  {
    at: t(20, 45),
    title: 'Shut down',
    detail: 'Pack your bag, set out clothes, write tomorrow’s top three. Screens off at 9:00.',
    tag: 'Plan',
  },
  { at: t(21, 30), title: 'Lights out', detail: '8 hours 15 minutes until the alarm.', tag: 'Sleep' },
];

const SATURDAY: ScheduleBlock[] = [
  {
    at: t(6, 45),
    title: 'Wake up',
    detail: 'Within an hour of your school-day alarm, so Monday is no shock.',
    tag: 'Sleep',
  },
  {
    at: t(7, 15),
    title: 'Morning session',
    detail: 'The Saturday session from the training week. Stretch afterward.',
    tag: 'Train',
  },
  {
    at: t(8, 15),
    title: 'Big breakfast',
    detail: 'Refuel: eggs, toast or pancakes, fruit, milk.',
    tag: 'Fuel',
  },
  {
    at: t(9),
    title: 'Flight lesson or ground school, 2 hr',
    detail: 'Log every hour. With no lesson this week, do a ground school block instead.',
    tag: 'Study',
  },
  {
    at: t(11, 30),
    title: 'AFOQT practice section',
    detail: 'One full timed section, then go over every miss.',
    tag: 'Study',
  },
  { at: t(12, 30), title: 'Lunch', detail: 'Half the plate fruits and vegetables.', tag: 'Fuel' },
  { at: t(13, 30), title: 'Free time', detail: 'Friends, family, rest. You earned it.', tag: 'Free' },
  { at: t(18, 30), title: 'Dinner', detail: 'Eat with family when you can.', tag: 'Fuel' },
  {
    at: t(22),
    title: 'Shut down',
    detail: 'Screens off. Bedtime can slide an hour on weekends, no more.',
    tag: 'Plan',
  },
  { at: t(22, 30), title: 'Lights out', detail: '8 hours 30 minutes until Sunday’s alarm.', tag: 'Sleep' },
];

const SUNDAY: ScheduleBlock[] = [
  { at: t(7), title: 'Wake up', detail: 'Same window as Saturday.', tag: 'Sleep' },
  { at: t(8), title: 'Walk or mobility, 30 min', detail: 'Rest day. Easy movement only.', tag: 'Train' },
  { at: t(9), title: 'Free morning', detail: 'Family, friends, rest. Your time.', tag: 'Free' },
  {
    at: t(14),
    title: 'Meal prep, 1 hr',
    detail: 'Cook protein for three days, cut fruit and vegetables, pack car snacks.',
    tag: 'Fuel',
  },
  { at: t(15), title: 'Homework catch-up', detail: 'Finish everything due Monday.', tag: 'Study' },
  {
    at: t(17),
    title: 'Weekly review, 30 min',
    detail: 'Run the weekly review in this app. Pick next week’s top three and put them on the calendar.',
    tag: 'Plan',
  },
  { at: t(18, 30), title: 'Dinner', detail: 'Early, so the night stays calm.', tag: 'Fuel' },
  { at: t(21), title: 'Shut down', detail: 'Bag packed, clothes out, alarm set for 5:45.', tag: 'Plan' },
  {
    at: t(21, 30),
    title: 'Lights out',
    detail: 'Back on the school-day clock: 8 hours 15 minutes.',
    tag: 'Sleep',
  },
];

export const DAY_KINDS: { id: DayKind; label: string }[] = [
  { id: 'school', label: 'School day' },
  { id: 'sat', label: 'Saturday' },
  { id: 'sun', label: 'Sunday' },
];

/** The schedule for a kind of day. In baseball season, practice takes the 5:00 training slot. */
export function scheduleFor(kind: DayKind, baseballSeason = false): ScheduleBlock[] {
  if (kind === 'sat') return SATURDAY;
  if (kind === 'sun') return SUNDAY;
  if (!baseballSeason) return SCHOOL_DAY;
  return SCHOOL_DAY.map((b) =>
    b.at === t(17)
      ? {
          ...b,
          title: 'Baseball practice or game',
          detail:
            'Practice replaces the main session in season. Eat the car snack before it and dinner right after.',
        }
      : b,
  );
}

/** Weekend days get their own schedule. A no-school weekday (a holiday or break) should use Saturday's. */
export function dayKindOf(d: Date): DayKind {
  const day = d.getDay();
  return day === 0 ? 'sun' : day === 6 ? 'sat' : 'school';
}

/** Index of the block in progress at `minutes` after midnight, or -1 before the first block. */
export function currentBlockIndex(blocks: ScheduleBlock[], minutes: number): number {
  let cur = -1;
  blocks.forEach((b, i) => {
    if (b.at <= minutes) cur = i;
  });
  return cur;
}

export function formatClock(minutes: number): { time: string; ampm: 'am' | 'pm' } {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return { time: `${h % 12 || 12}:${String(m).padStart(2, '0')}`, ampm: h < 12 ? 'am' : 'pm' };
}

/** Minutes asleep from a lights-out time to the next morning's wake-up. */
export function sleepMinutes(lightsOut: number, wake: number): number {
  return 24 * 60 - lightsOut + wake;
}

/* ---------- Training week ---------- */

export interface Session {
  label: string;
  run?: boolean;
}

export interface TrainingDay {
  day: number; // 0 = Sunday
  name: string;
  am: Session;
  pm: Session;
}

const WEEK: TrainingDay[] = [
  { day: 1, name: 'Mon', am: { label: 'Easy run, 25 min', run: true }, pm: { label: 'Strength A' } },
  {
    day: 2,
    name: 'Tue',
    am: { label: 'Push-up ladder' },
    pm: { label: 'Intervals: 6 × 400 m at goal 2-mile pace, 90 s walk between', run: true },
  },
  { day: 3, name: 'Wed', am: { label: 'Mobility, 20 min' }, pm: { label: 'Strength B' } },
  {
    day: 4,
    name: 'Thu',
    am: { label: 'Mobility, 20 min' },
    pm: { label: 'Tempo run, 20 min at a comfortably hard pace, then core', run: true },
  },
  { day: 5, name: 'Fri', am: { label: 'Push-up ladder' }, pm: { label: 'Strength C, lighter' } },
  {
    day: 6,
    name: 'Sat',
    am: { label: 'Long easy run, 40–50 min', run: true },
    pm: { label: 'Flight lesson or ground school' },
  },
  {
    day: 0,
    name: 'Sun',
    am: { label: 'Rest: walk or stretch' },
    pm: { label: 'Meal prep and weekly review' },
  },
];

/** In baseball season: two runs a week (Tuesday intervals and Thursday tempo, moved to the morning), short strength before school, practice after. */
const SEASON_WEEK: TrainingDay[] = [
  { day: 1, name: 'Mon', am: { label: 'Mobility, 20 min' }, pm: { label: 'Baseball practice' } },
  {
    day: 2,
    name: 'Tue',
    am: { label: 'Intervals: 4 × 400 m at goal 2-mile pace', run: true },
    pm: { label: 'Baseball practice' },
  },
  { day: 3, name: 'Wed', am: { label: 'Strength A, 25 min' }, pm: { label: 'Baseball practice' } },
  { day: 4, name: 'Thu', am: { label: 'Tempo run, 15 min', run: true }, pm: { label: 'Baseball practice' } },
  { day: 5, name: 'Fri', am: { label: 'Push-up ladder' }, pm: { label: 'Baseball practice or game' } },
  { day: 6, name: 'Sat', am: { label: 'Mobility, 20 min' }, pm: { label: 'Flight lesson or ground school' } },
  {
    day: 0,
    name: 'Sun',
    am: { label: 'Rest: walk or stretch' },
    pm: { label: 'Meal prep and weekly review' },
  },
];

/** The training week, Monday first. */
export function trainingWeek(baseballSeason: boolean): TrainingDay[] {
  return baseballSeason ? SEASON_WEEK : WEEK;
}

export function runsInWeek(week: TrainingDay[]): number {
  return week.reduce((n, d) => n + (d.am.run ? 1 : 0) + (d.pm.run ? 1 : 0), 0);
}

export const WORKOUTS: { name: string; detail: string }[] = [
  {
    name: 'Strength A',
    detail: 'Goblet squat 3×8 · push-ups, 4 sets near max · Romanian deadlift 3×8 · plank 3×40 s',
  },
  {
    name: 'Strength B',
    detail:
      'Pull-ups or inverted rows, 4 sets · dumbbell press 3×8 · walking lunges 3×10 each leg · dead bugs 3×10',
  },
  {
    name: 'Strength C',
    detail:
      'Circuit, 3 rounds: push-ups · squats · rows · reverse crunches, with 2 min of easy jogging between rounds',
  },
  {
    name: 'Ladder',
    detail:
      'Push-ups 1, 2, 3 … up to 8 and back down, resting as needed, then 3 easy rounds of your core event',
  },
];

/* ---------- Fuel ---------- */

export const PLATE: { label: string; note: string; color: string }[] = [
  { label: 'Half: fruits and vegetables', note: 'The colour on the plate', color: '#5f8f4e' },
  { label: 'A quarter: protein', note: 'Eggs, chicken, fish, beans, lean meat', color: 'rgb(var(--accent))' },
  { label: 'A quarter: grains', note: 'Rice, pasta, bread, oats, ideally whole grain', color: '#c8a25a' },
  {
    label: 'Milk or water on the side',
    note: 'Not soda, sports drinks or energy drinks',
    color: 'rgb(var(--muted))',
  },
];

export const MEALS: { when: string; what: string }[] = [
  {
    when: '6:30 am',
    what: 'Eggs and toast with a banana, or oatmeal made with milk and topped with peanut butter',
  },
  { when: 'Lunch', what: 'A full plate from the line, or a packed sandwich, fruit and milk. Never skip it.' },
  {
    when: '3:45 drive',
    what: 'Packed the night before: Greek yogurt or a peanut butter sandwich, plus fruit and water',
  },
  { when: '6:00 pm', what: 'Dinner within about an hour of training: protein, rice or potatoes, vegetables' },
  {
    when: 'Sunday',
    what: 'Meal prep: cook protein for three days, cut fruit and vegetables, pack the week’s car snacks',
  },
];

/* ---------- Rules and the daily checklist ---------- */

export const RULES: { title: string; detail: string }[] = [
  {
    title: 'Plan tomorrow tonight',
    detail:
      'Write the top three before screens go off at 9:00. Bag packed, clothes out, snack in the fridge.',
  },
  {
    title: 'Never miss twice',
    detail:
      'One missed session is a bad day. Two in a row is the start of a new habit, so the next one always happens.',
  },
  {
    title: 'Water bottle everywhere',
    detail: 'Refill it at lunch and again before training. Water, not sports drinks, for everyday hydration.',
  },
  {
    title: 'Phone sleeps outside your room',
    detail: 'Charge it in the kitchen and use a cheap alarm clock.',
  },
  {
    title: 'No caffeine after lunch',
    detail: 'And no energy drinks at all. Sleep is the training you can’t make up later.',
  },
  {
    title: 'Keep score',
    detail:
      'Check off the non-negotiables daily, log workouts and tests in Logbooks, and run the weekly review on Sunday.',
  },
];

export const HEALTH_CHECKS: { id: string; label: string }[] = [
  { id: 'sleep', label: 'Lights out on time last night' },
  { id: 'train', label: 'Training session done' },
  { id: 'fuel', label: 'Breakfast, lunch and the car snack eaten' },
  { id: 'study', label: 'Homework block, phone out of the room' },
  { id: 'drill', label: '30-minute study block' },
  { id: 'plan', label: 'Tomorrow’s top three written' },
];

/** Key for a day's checklist in the kv table. */
export const healthKey = (date: string) => `health:${date}`;

export type HealthDay = Record<string, boolean>;

export function checksDone(day: HealthDay | undefined): number {
  return HEALTH_CHECKS.filter((c) => day?.[c.id]).length;
}
