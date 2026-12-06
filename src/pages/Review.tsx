import { useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db';
import { useSettings, useToday } from '../hooks';
import { addDaysISO, formatDate, isBetween, weekday, weekStartISO } from '../lib/dates';
import { blocksForDay, ROUTINE } from '../content/routine';
import { DRILLS } from '../practice/drills';
import { Button, Card, EmptyState, PageHeader, Stat, TextArea } from '../components/ui';
import type { ISODate, PracticeResult, WeeklyReview } from '../types';

const accuracy = (rs: PracticeResult[]) => {
  const a = rs.reduce((n, r) => n + r.attempted, 0);
  return a ? Math.round((rs.reduce((n, r) => n + r.correct, 0) / a) * 100) : null;
};

export function nextWeekPlan(baseballSeason: boolean): string[] {
  return ROUTINE.map(
    (d) =>
      `${d.name}: ${blocksForDay(d.day, baseballSeason)
        .map((b) => b.label)
        .join(' + ')}`,
  );
}

export default function Review() {
  const today = useToday();
  const [settings] = useSettings();
  const start = weekStartISO(today);
  const end = addDaysISO(start, 6);
  const prevStart = addDaysISO(start, -7);
  const prevEnd = addDaysISO(start, -1);
  const inWeek = (d?: ISODate) => !!d && isBetween(d, start, end);

  const flights = useLiveQuery(
    () => db.flights.where('date').between(start, end, true, true).toArray(),
    [start, end],
  );
  const sims = useLiveQuery(
    () => db.sims.where('date').between(start, end, true, true).toArray(),
    [start, end],
  );
  const workouts = useLiveQuery(
    () => db.workouts.where('date').between(start, end, true, true).toArray(),
    [start, end],
  );
  const fitness = useLiveQuery(
    () => db.fitness.where('date').between(start, end, true, true).toArray(),
    [start, end],
  );
  const leadership = useLiveQuery(
    () => db.leadership.where('date').between(start, end, true, true).toArray(),
    [start, end],
  );
  const routine = useLiveQuery(
    () => db.routineLog.where('date').between(start, end, true, true).toArray(),
    [start, end],
  );
  const practice = useLiveQuery(
    () => db.practice.where('date').between(prevStart, end, true, true).toArray(),
    [prevStart, end],
  );
  const milestones = useLiveQuery(() => db.milestones.toArray(), []);
  const reviews = useLiveQuery(() => db.reviews.orderBy('weekStart').reverse().toArray(), []);
  const existing = reviews?.find((r) => r.weekStart === start);

  const [fix, setFix] = useState('');
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);

  const thisWeek = (practice ?? []).filter((p) => inWeek(p.date));
  const lastWeek = (practice ?? []).filter((p) => isBetween(p.date, prevStart, prevEnd));
  const acc = accuracy(thisWeek);
  const accPrev = accuracy(lastWeek);
  const completed = (milestones ?? []).filter((m) => m.done && inWeek(m.doneDate));
  const plan = useMemo(() => nextWeekPlan(settings.baseballSeason), [settings.baseballSeason]);

  const counts: Record<string, number> = {
    Flights: flights?.length ?? 0,
    'Flight hours': Math.round((flights ?? []).reduce((n, f) => n + f.totalHours, 0) * 10) / 10,
    'Sim sessions': sims?.length ?? 0,
    Workouts: workouts?.length ?? 0,
    'Miles run': Math.round((workouts ?? []).reduce((n, w) => n + (w.distanceMi ?? 0), 0) * 10) / 10,
    'Fitness tests': fitness?.length ?? 0,
    'Practice sets': thisWeek.length,
    'Leadership entries': leadership?.length ?? 0,
    'Routine blocks done': routine?.length ?? 0,
  };

  const save = async () => {
    if (!fix.trim()) {
      setError('Write one thing to fix next week. It is required.');
      return;
    }
    const review: WeeklyReview = {
      id: `rev-${start}`,
      weekStart: start,
      weekEnd: end,
      createdOn: today,
      counts,
      practiceAccuracy: acc,
      milestonesCompleted: completed.map((m) => m.title),
      fixNextWeek: fix.trim(),
      nextWeekPlan: plan,
    };
    await db.reviews.put(review);
    setError('');
    setSaved(true);
  };

  const byDrill = DRILLS.map((d) => ({
    d,
    acc: accuracy(thisWeek.filter((p) => p.drill === d.id)),
    prev: accuracy(lastWeek.filter((p) => p.drill === d.id)),
  })).filter((x) => x.acc !== null || x.prev !== null);

  return (
    <>
      <PageHeader
        title="Weekly review"
        subtitle={`Week of ${formatDate(start)} – ${formatDate(end)}${weekday(today) === 6 ? ' · Saturday: review day' : ''}`}
      />

      <Card title="1. What you logged this week">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {Object.entries(counts).map(([k, v]) => (
            <Stat key={k} label={k} value={v} />
          ))}
        </div>
      </Card>

      <Card title="2. Practice accuracy" className="mt-4">
        <p className="text-sm text-ink">
          This week: <strong className="font-mono">{acc === null ? '—' : `${acc}%`}</strong> · Last week:{' '}
          <span className="font-mono">{accPrev === null ? '—' : `${accPrev}%`}</span>
          {acc !== null && accPrev !== null && (
            <span className={acc >= accPrev ? 'ml-2 text-ok' : 'ml-2 text-warn'}>
              {acc >= accPrev ? '▲' : '▼'} {Math.abs(acc - accPrev)} pts
            </span>
          )}
        </p>
        {byDrill.length > 0 && (
          <ul className="mt-2 grid gap-1 text-sm sm:grid-cols-2">
            {byDrill.map(({ d, acc: a, prev }) => (
              <li key={d.id} className="text-muted">
                {d.title}: <span className="font-mono text-ink">{a ?? '—'}%</span> (last week {prev ?? '—'}%)
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card title="3. Milestones completed" className="mt-4">
        {completed.length === 0 ? (
          <p className="text-sm text-muted">None this week.</p>
        ) : (
          <ul className="list-disc pl-5 text-sm text-ink">
            {completed.map((m) => (
              <li key={m.id}>{m.title}</li>
            ))}
          </ul>
        )}
      </Card>

      <Card title="4. One thing to fix next week" className="mt-4">
        <TextArea
          label="Fix next week (required)"
          value={fix}
          onChange={(e) => {
            setFix(e.target.value);
            setSaved(false);
          }}
          placeholder={existing?.fixNextWeek ?? 'e.g. Stop skipping the Thursday tempo run'}
          aria-required="true"
          aria-invalid={!!error}
        />
        {error && (
          <p role="alert" className="mt-1 text-sm text-danger">
            {error}
          </p>
        )}
      </Card>

      <Card title="5. Next week's plan" className="mt-4">
        <ul className="space-y-1 text-sm text-ink">
          {plan.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
        <div className="mt-4 flex items-center gap-3">
          <Button variant="primary" onClick={save}>
            {existing ? 'Update this week’s review' : 'Save review'}
          </Button>
          {saved && (
            <span role="status" className="text-sm text-ok">
              Saved.
            </span>
          )}
        </div>
      </Card>

      <Card title="Past reviews" className="mt-6">
        {!reviews?.length ? (
          <EmptyState title="No reviews saved yet." />
        ) : (
          <ul className="divide-y divide-line">
            {reviews.map((r) => (
              <li key={r.id} className="py-3 text-sm">
                <p className="font-medium text-ink">Week of {formatDate(r.weekStart)}</p>
                <p className="text-muted">
                  {Object.entries(r.counts)
                    .filter(([, v]) => v)
                    .map(([k, v]) => `${k}: ${v}`)
                    .join(' · ') || 'Nothing logged'}
                  {r.practiceAccuracy !== null && ` · Practice ${r.practiceAccuracy}%`}
                </p>
                <p className="mt-1 text-warn">Fix: {r.fixNextWeek}</p>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </>
  );
}
