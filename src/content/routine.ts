export interface RoutineBlock {
  key: string; // stable per weekday, e.g. 'tue-main'
  label: string;
  kind: 'main' | 'short';
  run?: boolean; // dropped in baseball season when it is the cut run
}

export interface RoutineDay {
  day: number; // 0 = Sunday
  name: string;
  main: RoutineBlock;
  short: RoutineBlock;
}

/** The weekly routine, Monday first. */
export const ROUTINE: RoutineDay[] = [
  {
    day: 1,
    name: 'Mon',
    main: { key: 'mon-main', label: 'AFOQT math set', kind: 'main' },
    short: { key: 'mon-short', label: 'Push-up and sit-up test sets', kind: 'short' },
  },
  {
    day: 2,
    name: 'Tue',
    main: { key: 'tue-main', label: 'Interval run', kind: 'main', run: true },
    short: { key: 'tue-short', label: 'Instrument Comprehension drill', kind: 'short' },
  },
  {
    day: 3,
    name: 'Wed',
    main: { key: 'wed-main', label: 'Flight lesson or sim session', kind: 'main' },
    short: { key: 'wed-short', label: 'Table Reading / Block Counting', kind: 'short' },
  },
  {
    day: 4,
    name: 'Thu',
    main: { key: 'thu-main', label: 'Tempo run + strength', kind: 'main', run: true },
    short: { key: 'thu-short', label: 'Vocabulary (20 words)', kind: 'short' },
  },
  {
    day: 5,
    name: 'Fri',
    main: { key: 'fri-main', label: 'Reading', kind: 'main' },
    short: { key: 'fri-short', label: 'Chair-fly the next lesson', kind: 'short' },
  },
  {
    day: 6,
    name: 'Sat',
    main: { key: 'sat-main', label: 'Flight lesson; easy run', kind: 'main', run: true },
    short: { key: 'sat-short', label: 'Logbook and weekly review', kind: 'short' },
  },
  {
    day: 0,
    name: 'Sun',
    main: { key: 'sun-main', label: 'Rest', kind: 'main' },
    short: { key: 'sun-short', label: 'Plan next week', kind: 'short' },
  },
];

/**
 * Blocks for a weekday. Baseball season cuts runs to two per week (keeps the Tuesday
 * interval and Thursday tempo runs, drops the Saturday easy run) and keeps every short block.
 */
export function blocksForDay(day: number, baseballSeason: boolean): RoutineBlock[] {
  const d = ROUTINE.find((r) => r.day === day);
  if (!d) return [];
  let main = d.main;
  if (baseballSeason && d.day === 6)
    main = { ...main, label: 'Flight lesson (no run: baseball season)', run: false };
  return [main, d.short];
}

export function runsPerWeek(baseballSeason: boolean): number {
  return ROUTINE.reduce((n, d) => n + (blocksForDay(d.day, baseballSeason)[0].run ? 1 : 0), 0);
}
