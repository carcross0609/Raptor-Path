import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db';
import { useMilestones, useNow, useOmState, useSettings } from '../hooks';
import { addDaysISO, countdown, formatDate, todayISO, weekday } from '../lib/dates';
import {
  flightTotals,
  formatClock,
  milestoneDate,
  pcsmEligibleHours,
  practiceStreak,
  sortByDate,
  superScore,
} from '../lib/calc';
import { blocksForDay } from '../content/routine';
import { currentBlockIndex, dayKindOf, formatClock as clockOf, scheduleFor } from '../content/health';
import { PHASE_LABEL } from '../content/milestones';
import { Badge, Card, cx, PageHeader, ProgressBar, Stat } from '../components/ui';
import { isStale } from '../components/SourceChip';
import { CountUp } from '../components/motion';
import type { DrillKind, Milestone } from '../types';

const DRILL_LABEL: Record<DrillKind, string> = {
  math: 'Math',
  tableReading: 'Table Reading',
  instrumentComprehension: 'Instrument Comp.',
  blockCounting: 'Block Counting',
  vocab: 'Vocabulary',
  aviationInfo: 'Aviation Info',
  orientation: 'Orientation',
};

/** Everything at a glance: deadlines, today, readiness, timeline, practice, flying, fitness, program status. */
export default function Dashboard() {
  const now = useNow(60_000);
  const today = todayISO(now);
  const [settings] = useSettings();
  const milestones = useMilestones();
  const om = useOmState();
  const flights = useLiveQuery(() => db.flights.orderBy('date').toArray(), []);
  const afoqt = useLiveQuery(() => db.afoqt.toArray(), []);
  const fitness = useLiveQuery(() => db.fitness.orderBy('date').toArray(), []);
  const practice = useLiveQuery(() => db.practice.orderBy('date').toArray(), []);
  const facts = useLiveQuery(() => db.facts.toArray(), []);
  const routineToday = useLiveQuery(() => db.routineLog.where('date').equals(today).toArray(), [today]);
  const vocabDue = useLiveQuery(() => db.vocab.where('dueOn').belowOrEqual(today).count(), [today]);
  const lastReview = useLiveQuery(() => db.reviews.orderBy('weekStart').last(), []);

  const all = milestones ?? [];
  const open = sortByDate(all.filter((m) => !m.done));
  const criticalAhead = open.filter((m) => m.critical && m.dueDate && m.dueDate >= today);
  const nextCritical = criticalAhead[0];
  const overdueCritical = open.filter((m) => m.critical && m.dueDate && m.dueDate < today);
  const upcoming = open.filter((m) => (milestoneDate(m) ?? '') >= today).slice(0, 7);
  const doneCount = all.filter((m) => m.done).length;

  const totals = flightTotals(flights ?? []);
  const eligible = pcsmEligibleHours(totals.total, settings.pcsmFlightHourCap);
  const lastFlight = flights?.[flights.length - 1];
  const best = superScore(afoqt ?? []);
  const lastTest = fitness?.[fitness.length - 1];
  const lastRun = [...(fitness ?? [])].reverse().find((f) => f.cardioType === 'run2mi' && f.run2miSeconds);
  const goal = settings.twoMileGoalSeconds;
  const streak = practiceStreak(practice ?? [], today);
  const weekAgo = addDaysISO(today, -6);
  const setsThisWeek = (practice ?? []).filter((p) => p.date >= weekAgo).length;
  const lastByDrill = new Map<DrillKind, number>();
  for (const p of practice ?? []) lastByDrill.set(p.drill, Math.round((p.correct / p.attempted) * 100));
  const staleCount = (facts ?? []).filter((f) => isStale(f, today)).length;
  const blocks = blocksForDay(weekday(today), settings.baseballSeason);
  const daySchedule = scheduleFor(dayKindOf(now), settings.baseballSeason);
  const nowBlock = daySchedule[currentBlockIndex(daySchedule, now.getHours() * 60 + now.getMinutes())];
  const doneKeys = new Set((routineToday ?? []).map((r) => r.blockKey));
  const isSaturday = weekday(today) === 6;

  const toggleBlock = async (key: string, label: string) => {
    const id = `${today}:${key}`;
    if (doneKeys.has(key)) await db.routineLog.delete(id);
    else await db.routineLog.put({ id, date: today, blockKey: key, label });
  };

  return (
    <>
      <PageHeader
        title="Dashboard"
        subtitle={`${formatDate(today, 'EEEE, MMMM d, yyyy')} · Everything in one place.`}
      />

      {(overdueCritical.length > 0 || staleCount > 0 || isSaturday) && (
        <div className="mb-5 space-y-2">
          {overdueCritical.length > 0 && (
            <div role="alert" className="border-l-2 border-danger bg-panel px-4 py-3 text-sm text-danger">
              Overdue critical item{overdueCritical.length > 1 ? 's' : ''}:{' '}
              {overdueCritical.map((m) => m.title).join('; ')}. Mark done on the Checklist if finished.
            </div>
          )}
          {staleCount > 0 && (
            <Alert tone="warn" to="/facts?stale=1" action="Review stale facts">
              {staleCount} fact{staleCount === 1 ? ' is' : 's are'} past {staleCount === 1 ? 'its' : 'their'}{' '}
              re-verify date.
            </Alert>
          )}
          {isSaturday && (
            <Alert tone="accent" to="/review" action="Do your weekly review">
              It's Saturday. Time for the weekly review.
            </Alert>
          )}
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-12">
        {/* ---- Row 1: deadline, Order of Merit, today ---- */}
        <DeadlineCard milestone={nextCritical} then={criticalAhead.slice(1, 3)} now={now} />

        <Card title="Order of Merit estimate" className="lg:col-span-4">
          {om.estimate ? (
            <>
              <p className="font-mono text-6xl font-medium tracking-tighter text-ink">
                <CountUp value={om.estimate.score} decimals={1} />
              </p>
              <RangeBar low={om.estimate.low} high={om.estimate.high} score={om.estimate.score} />
              <p className="mt-3 text-sm text-muted">
                Range {om.estimate.low.toFixed(1)}–{om.estimate.high.toFixed(1)}
                {om.estimate.missing.length > 0 &&
                  ` · ${om.estimate.missing.length} input${om.estimate.missing.length > 1 ? 's' : ''} unknown`}
              </p>
            </>
          ) : (
            <p className="text-sm text-warn">Weights don't total 100%. Fix them in the Estimator.</p>
          )}
          <p className="mt-3 text-xs text-muted">An estimate using published weights, not a prediction.</p>
          <div className="mt-3">
            <CardLink to="/estimator">Open estimator</CardLink>
          </div>
        </Card>

        <Card title="Today" className="lg:col-span-4" actions={<CardLink to="/health">Health</CardLink>}>
          {nowBlock && (
            <Link
              to="/health"
              className="mb-3 block border-l-2 border-accent bg-panel2 px-3 py-2 text-sm"
              data-testid="dashboard-now"
            >
              <span className="eyebrow block text-muted">Right now</span>
              <span className="font-mono text-accent">
                {clockOf(nowBlock.at).time}
                {clockOf(nowBlock.at).ampm}
              </span>{' '}
              <span className="font-medium text-ink">{nowBlock.title}</span>
            </Link>
          )}
          <ul className="space-y-2">
            {blocks.map((b) => {
              const done = doneKeys.has(b.key);
              return (
                <li key={b.key}>
                  <button
                    type="button"
                    onClick={() => toggleBlock(b.key, b.label)}
                    aria-pressed={done}
                    className={cx(
                      'flex w-full items-center gap-3 border p-3 text-left text-sm transition-colors duration-300',
                      done ? 'border-ok/60 bg-panel2' : 'border-line hover:border-ink',
                    )}
                  >
                    <span
                      aria-hidden="true"
                      className={cx(
                        'flex h-5 w-5 shrink-0 items-center justify-center border text-xs',
                        done ? 'border-ok bg-ok text-bg' : 'border-line',
                      )}
                    >
                      {done ? '✓' : ''}
                    </span>
                    <span className="flex-1">
                      <span
                        className={cx('block font-medium', done ? 'text-muted line-through' : 'text-ink')}
                      >
                        {b.label}
                      </span>
                      <span className="eyebrow text-muted">
                        {b.kind === 'main' ? 'Main block' : 'Short block'}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
          <p className="mt-3 text-xs text-muted">
            {doneKeys.size} of {blocks.length} done
            {settings.baseballSeason && ' · Baseball season: two runs a week'}
          </p>
        </Card>

        {/* ---- Row 2: readiness strip ---- */}
        <Card title="Readiness" className="lg:col-span-12">
          <div className="grid grid-cols-2 gap-px border border-line bg-line md:grid-cols-3 xl:grid-cols-6">
            <Cell>
              <Stat
                label="Best AFOQT Pilot"
                value={best.pilot === undefined ? '—' : <CountUp value={best.pilot} />}
                sub={best.pilot === undefined ? 'No official attempt yet' : 'Official super-score'}
                tone={best.pilot !== undefined && best.pilot < 25 ? 'danger' : undefined}
              />
            </Cell>
            <Cell>
              <Stat
                label="Latest PCSM"
                value={om.loggedPcsm == null ? '—' : <CountUp value={om.loggedPcsm} />}
                sub="As reported"
              />
            </Cell>
            <Cell>
              <div className="eyebrow text-muted">PCSM-eligible hours</div>
              <div
                className="mt-2 font-mono text-2xl font-medium tracking-tight text-ink"
                data-testid="eligible-hours"
              >
                <CountUp value={eligible} decimals={1} />
                <span className="text-base text-muted"> / {settings.pcsmFlightHourCap}</span>
              </div>
              <div className="mt-3">
                <ProgressBar
                  value={eligible}
                  max={settings.pcsmFlightHourCap}
                  label="PCSM-eligible flight hours toward the cap"
                />
              </div>
            </Cell>
            <Cell>
              <Stat
                label="Latest 2-mile"
                value={formatClock(lastRun?.run2miSeconds)}
                sub={
                  lastRun?.run2miSeconds && goal
                    ? lastRun.run2miSeconds <= goal
                      ? `Goal ${formatClock(goal)} met`
                      : `${formatClock(lastRun.run2miSeconds - goal)} off the ${formatClock(goal)} goal`
                    : 'Log a fitness test'
                }
                tone={lastRun?.run2miSeconds && goal && lastRun.run2miSeconds <= goal ? 'ok' : undefined}
              />
            </Cell>
            <Cell>
              <Stat
                label="Current GPA"
                value={om.loggedGpa == null ? '—' : <CountUp value={om.loggedGpa} decimals={2} />}
                sub="Cumulative"
              />
            </Cell>
            <Cell>
              <Stat
                label="Practice streak"
                value={
                  <>
                    <CountUp value={streak} /> day{streak === 1 ? '' : 's'}
                  </>
                }
                sub={`${setsThisWeek} set${setsThisWeek === 1 ? '' : 's'} this week`}
                tone={streak >= 3 ? 'ok' : undefined}
              />
            </Cell>
          </div>
        </Card>

        {/* ---- Row 3: timeline and practice ---- */}
        <Card
          title="Coming up"
          className="lg:col-span-7"
          actions={<CardLink to="/timeline">Timeline</CardLink>}
        >
          {upcoming.length === 0 ? (
            <p className="text-sm text-muted">Nothing upcoming.</p>
          ) : (
            <ul className="divide-y divide-line border-y border-line">
              {upcoming.map((m) => (
                <li key={m.id} className="grid grid-cols-[6.5rem_1fr_auto] items-center gap-3 py-3 text-sm">
                  <span className="font-mono text-xs text-muted">{formatDate(milestoneDate(m))}</span>
                  <span className="min-w-0 text-ink">
                    {m.title} {m.critical && <Badge tone="danger">Critical</Badge>}
                    {!m.dueDate && <span className="ml-1 text-xs text-muted">(target)</span>}
                  </span>
                  <span className="eyebrow hidden text-muted sm:inline">{PHASE_LABEL[m.phase]}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card title="Practice" className="lg:col-span-5" actions={<CardLink to="/practice">Drills</CardLink>}>
          <ul className="space-y-2.5">
            {(Object.keys(DRILL_LABEL) as DrillKind[]).map((d) => {
              const pct = lastByDrill.get(d);
              return (
                <li key={d} className="grid grid-cols-[8.5rem_1fr_3rem] items-center gap-3 text-sm">
                  <Link to={`/practice/${d}`} className="sweep truncate text-ink">
                    {DRILL_LABEL[d]}
                  </Link>
                  <ProgressBar
                    value={pct ?? 0}
                    label={`${DRILL_LABEL[d]} last accuracy`}
                    tone={pct !== undefined && pct >= 80 ? 'ok' : 'accent'}
                  />
                  <span className="text-right font-mono text-xs text-muted">
                    {pct === undefined ? '—' : `${pct}%`}
                  </span>
                </li>
              );
            })}
          </ul>
          <p className="mt-4 text-xs text-muted">Accuracy on the last set of each drill.</p>
        </Card>

        {/* ---- Row 4: flying, fitness, program ---- */}
        <Card title="Flying" className="lg:col-span-4" actions={<CardLink to="/logs">Logbook</CardLink>}>
          <dl className="grid grid-cols-3 gap-3">
            <Mini label="Total" value={totals.total.toFixed(1)} />
            <Mini label="PIC" value={totals.pic.toFixed(1)} />
            <Mini label="Solo" value={totals.solo.toFixed(1)} />
            <Mini label="X-country" value={totals.crossCountry.toFixed(1)} />
            <Mini label="Night" value={totals.night.toFixed(1)} />
            <Mini label="Landings" value={String(totals.landings)} />
          </dl>
          <p className="mt-4 border-t border-line pt-3 text-sm text-muted">
            {lastFlight
              ? `Last flight ${formatDate(lastFlight.date)} · ${lastFlight.aircraft} · ${lastFlight.totalHours.toFixed(1)} h`
              : 'No flights logged yet.'}
          </p>
        </Card>

        <Card
          title="Fitness"
          className="lg:col-span-4"
          actions={<CardLink to="/logs#fitness">Fitness log</CardLink>}
        >
          {lastTest ? (
            <>
              <dl className="grid grid-cols-3 gap-3">
                <Mini
                  label={lastTest.cardioType === 'run2mi' ? '2-mile' : 'HAMR'}
                  value={
                    lastTest.cardioType === 'run2mi'
                      ? formatClock(lastTest.run2miSeconds)
                      : String(lastTest.hamrShuttles ?? '—')
                  }
                />
                <Mini
                  label={lastTest.strengthType === 'pushups1min' ? 'Push-ups' : 'HR push-ups'}
                  value={String(lastTest.strengthReps ?? '—')}
                />
                <Mini
                  label={lastTest.coreType === 'plankSeconds' ? 'Plank' : 'Core'}
                  value={
                    lastTest.coreType === 'plankSeconds'
                      ? formatClock(lastTest.plankSeconds)
                      : String(lastTest.coreReps ?? '—')
                  }
                />
              </dl>
              <p className="mt-4 border-t border-line pt-3 text-sm text-muted">
                {lastTest.official ? 'Official' : 'Practice'} test · {formatDate(lastTest.date)}
              </p>
            </>
          ) : (
            <p className="text-sm text-muted">No fitness tests logged yet.</p>
          )}
        </Card>

        <Card
          title="Program"
          className="lg:col-span-4"
          actions={<CardLink to="/checklist">Checklist</CardLink>}
        >
          <div className="flex items-baseline justify-between text-sm">
            <span className="text-ink">Milestones done</span>
            <span className="font-mono text-muted">
              {doneCount} / {all.length}
            </span>
          </div>
          <div className="mt-2">
            <ProgressBar value={doneCount} max={Math.max(1, all.length)} label="Milestones completed" />
          </div>
          <dl className="mt-4 space-y-2 border-t border-line pt-3 text-sm">
            <Row label="Vocab cards due" value={vocabDue ?? 0} to="/practice/vocab" />
            <Row
              label="Stale facts"
              value={staleCount}
              to="/facts?stale=1"
              tone={staleCount > 0 ? 'warn' : undefined}
            />
            <Row
              label="Last weekly review"
              value={lastReview ? formatDate(lastReview.weekStart) : 'Never'}
              to="/review"
            />
          </dl>
        </Card>
      </div>
    </>
  );
}

function DeadlineCard({ milestone, then, now }: { milestone?: Milestone; then: Milestone[]; now: Date }) {
  if (!milestone?.dueDate)
    return (
      <Card title="Next critical deadline" className="lg:col-span-4">
        <p className="text-sm text-muted">No open critical deadlines. Nice work.</p>
      </Card>
    );
  const c = countdown(milestone.dueDate, now);
  const color = c.level === 'red' ? 'text-danger' : c.level === 'amber' ? 'text-warn' : 'text-accent';
  const value = c.showHours ? c.hours : c.days;
  const unit = c.showHours ? (c.hours === 1 ? 'hour' : 'hours') : c.days === 1 ? 'day' : 'days';
  return (
    <Card
      title="Next critical deadline"
      className={cx(
        'lg:col-span-4',
        c.level === 'red' ? 'border-danger/70' : c.level === 'amber' ? 'border-warn/70' : undefined,
      )}
    >
      <div data-testid="countdown" aria-live="polite" className="flex items-baseline gap-2">
        <span className={cx('font-mono text-7xl font-medium leading-none tracking-tighter', color)}>
          {value}
        </span>
        <span className={cx('eyebrow', color)}>{unit} left</span>
      </div>
      <p className="mt-4 font-medium tracking-tight text-ink">{milestone.title}</p>
      <p className="text-sm text-muted">
        Due {formatDate(milestone.dueDate, 'EEE, MMM d, yyyy')} (end of day)
      </p>
      {then.length > 0 && (
        <ul className="mt-4 space-y-1 border-t border-line pt-3 text-sm">
          <li className="eyebrow text-muted">Then</li>
          {then.map((m) => (
            <li key={m.id} className="flex justify-between gap-3">
              <span className="truncate text-ink">{m.title}</span>
              <span className="shrink-0 font-mono text-xs text-muted">{formatDate(m.dueDate)}</span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

/** The estimate's range on a 0–100 track, with the point estimate marked. */
function RangeBar({ low, high, score }: { low: number; high: number; score: number }) {
  return (
    <div className="relative mt-4 h-1.5 bg-panel2" aria-hidden="true">
      <div
        className="absolute inset-y-0 bg-accent/35"
        style={{ left: `${low}%`, width: `${Math.max(1, high - low)}%` }}
      />
      <div className="absolute -top-1 h-3.5 w-0.5 bg-accent" style={{ left: `${score}%` }} />
    </div>
  );
}

function Cell({ children }: { children: ReactNode }) {
  return <div className="bg-panel p-4 [&>div]:border-0 [&>div]:bg-transparent [&>div]:p-0">{children}</div>;
}

function Mini({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="eyebrow text-muted">{label}</dt>
      <dd className="mt-1 font-mono text-xl font-medium tracking-tight text-ink">{value}</dd>
    </div>
  );
}

function Row({ label, value, to, tone }: { label: string; value: ReactNode; to: string; tone?: 'warn' }) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <dt>
        <Link to={to} className="sweep text-ink">
          {label}
        </Link>
      </dt>
      <dd className={cx('font-mono', tone === 'warn' ? 'text-warn' : 'text-muted')}>{value}</dd>
    </div>
  );
}

function CardLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link to={to} className="nudge sweep inline-block text-sm font-medium text-ink">
      {children} <span className="arrow">→</span>
    </Link>
  );
}

function Alert({
  tone,
  to,
  action,
  children,
}: {
  tone: 'warn' | 'accent';
  to: string;
  action: string;
  children: ReactNode;
}) {
  return (
    <div
      role="status"
      className={cx(
        'flex flex-wrap items-center justify-between gap-2 border-l-2 bg-panel px-4 py-3 text-sm',
        tone === 'warn' ? 'border-warn' : 'border-accent',
      )}
    >
      <span className={tone === 'warn' ? 'text-warn' : 'text-ink'}>{children}</span>
      <Link to={to} className="sweep font-medium text-ink">
        {action} →
      </Link>
    </div>
  );
}
