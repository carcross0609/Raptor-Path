import {
  addDays,
  addYears,
  differenceInCalendarDays,
  differenceInHours,
  endOfDay,
  format,
  isValid,
  startOfWeek,
} from 'date-fns';
import type { ISODate } from '../types';

const ISO_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

/**
 * Parse 'YYYY-MM-DD' as a LOCAL calendar date (midnight local time).
 * Never use `new Date('2026-12-11')`: that is parsed as UTC midnight and
 * shows as Dec 10 in America/Chicago.
 */
export function parseISODate(iso: ISODate): Date {
  const m = ISO_RE.exec(iso);
  if (!m) throw new Error(`Invalid ISO date: ${iso}`);
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  if (!isValid(d)) throw new Error(`Invalid ISO date: ${iso}`);
  return d;
}

export function isISODate(value: unknown): value is ISODate {
  return typeof value === 'string' && ISO_RE.test(value);
}

/** Format a Date as a local 'YYYY-MM-DD'. */
export function toISODate(d: Date): ISODate {
  return format(d, 'yyyy-MM-dd');
}

export function todayISO(now: Date = new Date()): ISODate {
  return toISODate(now);
}

export function addDaysISO(iso: ISODate, days: number): ISODate {
  return toISODate(addDays(parseISODate(iso), days));
}

export function addMonthsISO(iso: ISODate, months: number): ISODate {
  const d = parseISODate(iso);
  return toISODate(new Date(d.getFullYear(), d.getMonth() + months, d.getDate()));
}

export function addYearsISO(iso: ISODate, years: number): ISODate {
  return toISODate(addYears(parseISODate(iso), years));
}

/** Whole calendar days from today to the date. DST-safe (counts dates, not 24h blocks). */
export function daysUntil(iso: ISODate, now: Date = new Date()): number {
  return differenceInCalendarDays(parseISODate(iso), now);
}

/** A deadline is due by the end of its local day (23:59:59.999). */
export function deadlineInstant(iso: ISODate): Date {
  return endOfDay(parseISODate(iso));
}

export interface Countdown {
  overdue: boolean;
  days: number; // calendar days until the due date
  hours: number; // real elapsed hours until the end of the due day
  showHours: boolean; // under 72 hours left
  level: 'normal' | 'amber' | 'red';
}

export function countdown(iso: ISODate, now: Date = new Date()): Countdown {
  const end = deadlineInstant(iso);
  const hours = differenceInHours(end, now);
  const days = daysUntil(iso, now);
  const overdue = end.getTime() < now.getTime();
  const showHours = !overdue && hours < 72;
  const level = overdue || days < 3 ? 'red' : days < 14 ? 'amber' : 'normal';
  return { overdue, days, hours, showHours, level };
}

export function formatDate(iso: ISODate | undefined, pattern = 'MMM d, yyyy'): string {
  if (!iso) return '—';
  return format(parseISODate(iso), pattern);
}

/** Sunday that starts the week containing `iso`. */
export function weekStartISO(iso: ISODate): ISODate {
  return toISODate(startOfWeek(parseISODate(iso), { weekStartsOn: 0 }));
}

export function isBetween(iso: ISODate, start: ISODate, end: ISODate): boolean {
  return iso >= start && iso <= end;
}

/** Weekday 0 = Sunday … 6 = Saturday, computed from the local calendar date. */
export function weekday(iso: ISODate): number {
  return parseISODate(iso).getDay();
}
