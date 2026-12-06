import { countdown, daysUntil, formatDate, parseISODate, toISODate, weekday } from '../lib/dates';

describe('local date handling (America/Chicago)', () => {
  it('runs in the Chicago time zone', () => {
    expect(Intl.DateTimeFormat().resolvedOptions().timeZone).toBe('America/Chicago');
  });

  it('keeps Dec 11, 2026 as Dec 11 (no UTC shift)', () => {
    const d = parseISODate('2026-12-11');
    expect(d.getFullYear()).toBe(2026);
    expect(d.getMonth()).toBe(11);
    expect(d.getDate()).toBe(11);
    expect(toISODate(d)).toBe('2026-12-11');
    expect(formatDate('2026-12-11')).toBe('Dec 11, 2026');
    expect(weekday('2026-12-11')).toBe(5); // Friday
  });

  it('round-trips late-evening times without rolling to the next day', () => {
    expect(toISODate(new Date(2026, 11, 11, 23, 30))).toBe('2026-12-11');
  });

  it('counts calendar days to the deadline', () => {
    expect(daysUntil('2026-12-11', new Date(2026, 11, 5, 21, 0))).toBe(6);
  });

  it('is correct across the spring-forward DST change (Mar 14, 2027)', () => {
    const now = new Date(2027, 2, 13, 12, 0); // Sat noon CST
    const c = countdown('2027-03-15', now);
    expect(c.days).toBe(2);
    // Sat noon → Mon 23:59:59 is 60 wall-clock hours, minus the hour lost to DST.
    expect(c.hours).toBe(58);
    expect(c.showHours).toBe(true);
    expect(c.level).toBe('red');
  });

  it('is correct across the fall-back DST change (Nov 7, 2027)', () => {
    const now = new Date(2027, 10, 6, 12, 0); // Sat noon CDT
    const c = countdown('2027-11-08', now);
    expect(c.days).toBe(2);
    expect(c.hours).toBe(60); // 59h59m wall clock + 1 extra hour = 60 full hours
  });

  it('switches color levels at 14 and 3 days', () => {
    const now = new Date(2026, 11, 1, 9, 0);
    expect(countdown('2026-12-20', now).level).toBe('normal');
    expect(countdown('2026-12-11', now).level).toBe('amber');
    expect(countdown('2026-12-03', now).level).toBe('red');
    expect(countdown('2026-11-30', now).overdue).toBe(true);
  });
});
