import {
  checksDone,
  currentBlockIndex,
  dayKindOf,
  formatClock,
  HEALTH_CHECKS,
  runsInWeek,
  scheduleFor,
  sleepMinutes,
  trainingWeek,
  type DayKind,
} from '../content/health';
import { runsPerWeek } from '../content/routine';
import { SEED_FACTS } from '../content/facts';

const KINDS: DayKind[] = ['school', 'sat', 'sun'];
const at = (h: number, m = 0) => h * 60 + m;
const wakeOf = (k: DayKind) => scheduleFor(k)[0].at;
const lightsOutOf = (k: DayKind) => scheduleFor(k).at(-1)!.at;

describe('health schedule', () => {
  it('every day runs in time order, starts with waking and ends with lights out', () => {
    for (const k of KINDS) {
      for (const season of [false, true]) {
        const blocks = scheduleFor(k, season);
        for (let i = 1; i < blocks.length; i++) expect(blocks[i].at).toBeGreaterThan(blocks[i - 1].at);
        expect(blocks[0].title).toBe('Wake up');
        expect(blocks.at(-1)!.title).toBe('Lights out');
      }
    }
  });

  it('fits school 8:00–3:45 with an hour of driving each way', () => {
    const blocks = scheduleFor('school');
    const find = (title: string) => blocks.find((b) => b.title === title)!;
    expect(find('Drive to school').at).toBe(at(7));
    expect(find('School').at).toBe(at(8));
    expect(find('Drive home').at).toBe(at(15, 45));
    const afterDrive = blocks[blocks.indexOf(find('Drive home')) + 1];
    expect(afterDrive.at).toBe(at(16, 45));
  });

  it('gives at least 8 hours of sleep every night of the week', () => {
    // Sunday–Thursday nights lead into a school day; Friday into Saturday; Saturday into Sunday.
    const nights: [DayKind, DayKind][] = [
      ['sun', 'school'],
      ['school', 'school'],
      ['school', 'sat'],
      ['sat', 'sun'],
    ];
    for (const [tonight, tomorrow] of nights)
      expect(sleepMinutes(lightsOutOf(tonight), wakeOf(tomorrow))).toBeGreaterThanOrEqual(8 * 60);
    expect(sleepMinutes(lightsOutOf('school'), wakeOf('school'))).toBe(8 * 60 + 15);
  });

  it('keeps weekend wake-ups within about an hour of the school-day alarm', () => {
    for (const k of ['sat', 'sun'] as const) expect(wakeOf(k) - wakeOf('school')).toBeLessThanOrEqual(75);
  });

  it('swaps the 5:00 session for practice in baseball season', () => {
    const block = scheduleFor('school', true).find((b) => b.at === at(17))!;
    expect(block.title).toMatch(/baseball/i);
    expect(scheduleFor('school', false).find((b) => b.at === at(17))!.title).not.toMatch(/baseball/i);
  });

  it('finds the block in progress', () => {
    const blocks = scheduleFor('school');
    expect(currentBlockIndex(blocks, at(4))).toBe(-1);
    expect(blocks[currentBlockIndex(blocks, at(5, 45))].title).toBe('Wake up');
    expect(blocks[currentBlockIndex(blocks, at(12))].title).toBe('School');
    expect(blocks[currentBlockIndex(blocks, at(23, 59))].title).toBe('Lights out');
  });

  it('picks the day kind from the weekday', () => {
    expect(dayKindOf(new Date(2026, 11, 6))).toBe('sun');
    expect(dayKindOf(new Date(2026, 11, 8))).toBe('school');
    expect(dayKindOf(new Date(2026, 11, 12))).toBe('sat');
  });

  it('formats clock times', () => {
    expect(formatClock(at(5, 45))).toEqual({ time: '5:45', ampm: 'am' });
    expect(formatClock(at(12, 30))).toEqual({ time: '12:30', ampm: 'pm' });
    expect(formatClock(at(21, 30))).toEqual({ time: '9:30', ampm: 'pm' });
  });
});

describe('training week', () => {
  it('covers all seven days, Monday first, with one rest day', () => {
    for (const season of [false, true]) {
      const week = trainingWeek(season);
      expect(week.map((d) => d.day)).toEqual([1, 2, 3, 4, 5, 6, 0]);
      expect(week.filter((d) => /rest/i.test(d.am.label)).length).toBe(1);
    }
  });

  it('matches the routine’s baseball-season rule of two runs a week', () => {
    expect(runsInWeek(trainingWeek(true))).toBe(runsPerWeek(true));
    expect(runsInWeek(trainingWeek(false))).toBeGreaterThan(runsInWeek(trainingWeek(true)));
  });
});

describe('health checklist and sources', () => {
  it('counts only known checks', () => {
    expect(checksDone(undefined)).toBe(0);
    expect(checksDone({ sleep: true, train: false, bogus: true })).toBe(1);
    expect(checksDone(Object.fromEntries(HEALTH_CHECKS.map((c) => [c.id, true])))).toBe(HEALTH_CHECKS.length);
  });

  it('every health fact the page cites is seeded with a source', () => {
    const ids = new Set(SEED_FACTS.map((f) => f.id));
    for (const id of ['health-sleep', 'health-activity', 'health-plate', 'health-energy-drinks', 'pfa-2026'])
      expect(ids.has(id)).toBe(true);
  });
});
