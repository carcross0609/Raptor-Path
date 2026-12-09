import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db';
import { useNow, useSettings } from '../hooks';
import { addDaysISO, todayISO } from '../lib/dates';
import {
  checksDone,
  currentBlockIndex,
  DAY_KINDS,
  dayKindOf,
  formatClock,
  HEALTH_CHECKS,
  healthKey,
  MEALS,
  PLATE,
  RULES,
  runsInWeek,
  scheduleFor,
  trainingWeek,
  WORKOUTS,
  type DayKind,
  type HealthDay,
  type ScheduleBlock,
} from '../content/health';
import { Card, cx, PageHeader, Stat, TabPanel, Tabs } from '../components/ui';
import { SourceChip } from '../components/SourceChip';
import type { Fact } from '../types';

const FACT_IDS = ['health-sleep', 'health-activity', 'health-plate', 'health-energy-drinks', 'pfa-2026'];

/** Schedule, training week, fuel, sleep and the daily non-negotiables. */
export default function Health() {
  const now = useNow(60_000);
  const today = todayISO(now);
  const [settings] = useSettings();
  const season = settings.baseballSeason;
  const todayKind = dayKindOf(now);
  const [kind, setKind] = useState<DayKind>(todayKind);
  const minutes = now.getHours() * 60 + now.getMinutes();

  const todayBlocks = scheduleFor(todayKind, season);
  const cur = currentBlockIndex(todayBlocks, minutes);
  const week = trainingWeek(season);

  const facts = useLiveQuery(() => db.facts.where('id').anyOf(FACT_IDS).toArray(), []);
  const fact = new Map<string, Fact>((facts ?? []).map((f) => [f.id, f]));
  const chip = (id: string) => {
    const f = fact.get(id);
    return f ? <SourceChip fact={f} /> : null;
  };

  return (
    <>
      <PageHeader
        title="Health"
        subtitle="A day built around school, the drive and the flight line: one schedule for training, food, study and sleep, at the same times every day so none of it takes willpower."
      />

      <div className="grid gap-4 lg:grid-cols-12">
        <NowCard blocks={todayBlocks} cur={cur} kind={todayKind} />
        <Checklist today={today} />

        <Card title="Daily schedule" className="lg:col-span-7">
          <Tabs tabs={DAY_KINDS} value={kind} onChange={setKind} label="Day" />
          <TabPanel id={kind}>
            <Schedule blocks={scheduleFor(kind, season)} cur={kind === todayKind ? cur : -1} />
            <p className="mt-4 text-sm text-muted">
              On a weekday with no school, use the Saturday schedule.
              {season
                ? ' Baseball season is on in Settings, so practice takes the 5:00 slot.'
                : ' In baseball season, turn it on in Settings and practice takes the 5:00 slot.'}
            </p>
          </TabPanel>
        </Card>

        <Card title="Fuel" className="lg:col-span-5">
          <p className="mb-4 text-sm text-muted">
            Breakfast at 6:30 has to last until lunch, and lunch has to cover a drive and a workout. Fill both
            gaps on purpose.
          </p>
          <div className="grid grid-cols-[minmax(0,9rem)_minmax(0,1fr)] items-center gap-4 border border-line bg-panel2 p-4">
            <Plate />
            <ul className="space-y-2 text-sm">
              {PLATE.map((p) => (
                <li key={p.label} className="grid grid-cols-[0.75rem_minmax(0,1fr)] items-baseline gap-2">
                  <span aria-hidden="true" className="h-3 w-3" style={{ background: p.color }} />
                  <span>
                    <span className="block font-medium text-ink">{p.label}</span>
                    <span className="text-muted">{p.note}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <p className="mt-2 flex flex-wrap gap-1">
            {chip('health-plate')}
            {chip('health-energy-drinks')}
          </p>
          <dl className="mt-4 divide-y divide-line border-t border-line text-sm">
            {MEALS.map((m) => (
              <div key={m.when} className="grid gap-1 py-2.5 sm:grid-cols-[6.5rem_minmax(0,1fr)] sm:gap-3">
                <dt className="eyebrow pt-0.5 text-muted">{m.when}</dt>
                <dd className="text-ink">{m.what}</dd>
              </div>
            ))}
          </dl>
        </Card>

        <Card
          title={season ? 'Training week · baseball season' : 'Training week'}
          className="lg:col-span-12"
          actions={
            <Link to="/logs#fitness" className="nudge sweep text-sm font-medium text-ink">
              Log a workout <span className="arrow">→</span>
            </Link>
          }
        >
          <p className="mb-4 max-w-3xl text-sm text-muted">
            Built for the PFA: the 2-mile run, push-ups and a core event. {chip('pfa-2026')}{' '}
            {runsInWeek(week)} runs a week{season ? ', cut back for baseball season' : ''},{' '}
            {season ? 'short strength before school' : 'strength three times'}, one full rest day.{' '}
            {chip('health-activity')}
          </p>
          <div className="grid gap-2 lg:grid-cols-7">
            {week.map((d) => {
              const isToday = d.day === now.getDay();
              return (
                <article
                  key={d.day}
                  aria-current={isToday ? 'date' : undefined}
                  className={cx(
                    'grid grid-cols-[3rem_minmax(0,1fr)] gap-x-3 gap-y-2 border p-3 sm:grid-cols-[3rem_minmax(0,1fr)_minmax(0,1fr)] lg:block',
                    isToday ? 'border-accent bg-panel2' : 'border-line',
                  )}
                >
                  <h3 className={cx('eyebrow lg:mb-3', isToday ? 'text-accent' : 'text-ink')}>
                    {d.name}
                    {isToday && <span className="sr-only"> (today)</span>}
                  </h3>
                  <Session when="Morning" label={d.am.label} run={d.am.run} />
                  <Session
                    when="After school"
                    label={d.pm.label}
                    run={d.pm.run}
                    className="col-start-2 sm:col-start-auto"
                  />
                </article>
              );
            })}
          </div>
          <dl className="mt-5 grid gap-x-6 gap-y-3 border-t border-line pt-4 text-sm md:grid-cols-2">
            {WORKOUTS.map((w) => (
              <div key={w.name}>
                <dt className="font-medium text-ink">{w.name}</dt>
                <dd className="text-muted">{w.detail}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 border-t border-line pt-4 text-sm text-muted">
            <span className="font-medium text-ink">Ramp up first.</span> For three weeks, do about half of
            each run and half the sets, then add a little each week. On the first Friday of each month, swap
            Strength C for a full practice PFA and log it in the fitness log. Confirm current events and
            scoring with Det 805.
          </p>
        </Card>

        <Card title="Rules that hold the plan" className="lg:col-span-7">
          <ul className="grid gap-2 sm:grid-cols-2">
            {RULES.map((r) => (
              <li key={r.title} className="border border-line p-3">
                <p className="font-medium text-ink">{r.title}</p>
                <p className="mt-1 text-sm text-muted">{r.detail}</p>
              </li>
            ))}
          </ul>
        </Card>

        <Card title="Sleep and recovery" className="lg:col-span-5">
          <div className="grid grid-cols-2 gap-2">
            <Stat label="School nights" value="8:15" sub="9:30 pm to 5:45 am" />
            <Stat label="Recommended" value="8–10 h" sub="Ages 13 to 18" />
          </div>
          <p className="mt-2">{chip('health-sleep')}</p>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-ink marker:text-muted">
            <li>Same wake-up time every day, within an hour on weekends.</li>
            <li>Screens off at 9:00; the phone charges outside your room.</li>
            <li>No caffeine after lunch, and no energy drinks.</li>
            <li>Sunday is a full rest day. Sore is normal; sharp pain is not.</li>
          </ul>
          <div role="note" className="mt-5 border border-warn/60 p-3 text-sm text-muted">
            <span className="font-medium text-ink">Not medical advice.</span> Get a sports physical before
            starting a hard program, and tell a parent or doctor about sharp pain or pain that changes how you
            move. Ask a doctor before taking any supplement or medication: a military flight medical reviews
            them. If weight or body-size standards worry you, see a doctor or registered dietitian rather than
            dieting on your own. See{' '}
            <Link to="/medical" className="sweep text-ink">
              Medical
            </Link>
            .
          </div>
        </Card>
      </div>
    </>
  );
}

function Clock({ at, className }: { at: number; className?: string }) {
  const c = formatClock(at);
  return (
    <span className={cx('whitespace-nowrap font-mono tabular-nums', className)}>
      {c.time}
      <span className="ml-0.5 text-[0.55em] uppercase text-muted">{c.ampm}</span>
    </span>
  );
}

function NowCard({ blocks, cur, kind }: { blocks: ScheduleBlock[]; cur: number; kind: DayKind }) {
  const block = cur >= 0 ? blocks[cur] : null;
  const next = blocks[cur + 1] ?? null;
  return (
    <Card title="Right now" className="lg:col-span-7">
      {block ? (
        <div data-testid="health-now">
          <p className="eyebrow text-muted">
            {DAY_KINDS.find((d) => d.id === kind)?.label} · {block.tag}
          </p>
          <p className="mt-2 flex flex-wrap items-baseline gap-x-4 gap-y-1">
            <Clock at={block.at} className="text-4xl font-medium text-accent sm:text-5xl" />
            <span className="text-2xl font-medium tracking-tight text-ink sm:text-3xl">{block.title}</span>
          </p>
          <p className="mt-3 max-w-xl text-ink/80">{block.detail}</p>
        </div>
      ) : (
        <p className="text-ink" data-testid="health-now">
          Asleep. The day starts at <Clock at={blocks[0].at} />.
        </p>
      )}
      {next && (
        <p className="mt-5 border-t border-line pt-3 text-sm text-muted">
          Next: <Clock at={next.at} className="text-ink" /> <span className="text-ink">{next.title}</span>
        </p>
      )}
      <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Stat label="Sleep" value="8:15" sub="School nights" />
        <Stat label="Training" value="85 min" sub="Per school day" />
        <Stat label="Study" value="1:45" sub="Each school night" />
        <Stat label="Driving" value="2 h" sub="Audio lessons" />
      </div>
    </Card>
  );
}

function Checklist({ today }: { today: string }) {
  const start = addDaysISO(today, -6);
  const rows = useLiveQuery(
    () => db.kv.where('key').between(healthKey(start), healthKey(today), true, true).toArray(),
    [start, today],
  );
  const byDate = new Map((rows ?? []).map((r) => [r.key.slice('health:'.length), r.value as HealthDay]));
  const done = byDate.get(today) ?? {};
  const toggle = async (id: string) => {
    await db.kv.put({ key: healthKey(today), value: { ...done, [id]: !done[id] } });
  };
  const days = Array.from({ length: 7 }, (_, i) => addDaysISO(today, i - 6));
  const perfect = days.filter((d) => checksDone(byDate.get(d)) === HEALTH_CHECKS.length).length;

  return (
    <Card title="Today's non-negotiables" className="lg:col-span-5">
      <ul className="space-y-1.5">
        {HEALTH_CHECKS.map((c) => {
          const on = Boolean(done[c.id]);
          return (
            <li key={c.id}>
              <button
                type="button"
                aria-pressed={on}
                onClick={() => void toggle(c.id)}
                className={cx(
                  'flex min-h-11 w-full items-center gap-3 border px-3 py-2 text-left text-sm transition-colors duration-300',
                  on ? 'border-ok/60 bg-panel2' : 'border-line hover:border-ink',
                )}
              >
                <span
                  aria-hidden="true"
                  className={cx(
                    'flex h-5 w-5 shrink-0 items-center justify-center border text-xs',
                    on ? 'border-ok bg-ok text-bg' : 'border-line',
                  )}
                >
                  {on ? '✓' : ''}
                </span>
                <span className={cx(on ? 'text-muted line-through' : 'text-ink')}>{c.label}</span>
              </button>
            </li>
          );
        })}
      </ul>
      <div
        className="mt-4 grid grid-cols-7 gap-1.5 text-center"
        role="img"
        aria-label={`Last seven days: ${perfect} complete`}
      >
        {days.map((d) => {
          const n = checksDone(byDate.get(d));
          const label = new Date(`${d}T12:00:00`)
            .toLocaleDateString('en-US', { weekday: 'short' })
            .slice(0, 2);
          return (
            <div key={d} className={cx('text-xs', d === today ? 'text-ink' : 'text-muted')}>
              <span
                className={cx(
                  'mb-1 block h-6 border',
                  n === HEALTH_CHECKS.length
                    ? 'border-accent bg-accent'
                    : n > 0
                      ? 'border-accent/50 bg-accent/30'
                      : 'border-line',
                )}
              />
              {label}
            </div>
          );
        })}
      </div>
      <p className="mt-3 text-sm text-muted" data-testid="health-score">
        {checksDone(done)} of {HEALTH_CHECKS.length} today · {perfect} perfect{' '}
        {perfect === 1 ? 'day' : 'days'} this week
      </p>
    </Card>
  );
}

function Schedule({ blocks, cur }: { blocks: ScheduleBlock[]; cur: number }) {
  return (
    <ol className="border-t border-line">
      {blocks.map((b, i) => (
        <li
          key={b.at}
          aria-current={i === cur ? 'time' : undefined}
          className={cx(
            'grid grid-cols-[4.75rem_minmax(0,1fr)] gap-3 border-b border-l-2 border-b-line px-3 py-3 sm:grid-cols-[6rem_minmax(0,1fr)]',
            i === cur ? 'border-l-accent bg-accent/10' : 'border-l-transparent',
          )}
        >
          <Clock at={b.at} className="text-lg font-medium leading-tight text-ink sm:text-xl" />
          <div>
            <p className="flex flex-wrap items-center gap-2">
              <span className="font-medium text-ink">{b.title}</span>
              <span
                className={cx(
                  'eyebrow border px-1.5 py-px',
                  b.tag === 'Train' ? 'border-accent/60 text-accent' : 'border-line text-muted',
                )}
              >
                {b.tag}
              </span>
              {i === cur && <span className="eyebrow bg-accent px-1.5 py-px text-accentInk">Now</span>}
            </p>
            <p className="mt-0.5 text-sm text-muted">{b.detail}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

function Session({
  when,
  label,
  run,
  className,
}: {
  when: string;
  label: string;
  run?: boolean;
  className?: string;
}) {
  return (
    <p className={cx('text-sm lg:mb-3', className)}>
      <span className="eyebrow block text-muted">
        {when}
        {run && <span className="ml-1.5 text-accent">· Run</span>}
      </span>
      <span className="text-ink">{label}</span>
    </p>
  );
}

/** Half fruits and vegetables, a quarter protein, a quarter grains, with a glass on the side. */
function Plate() {
  return (
    <svg
      viewBox="0 0 220 200"
      className="h-auto w-full"
      role="img"
      aria-label="Plate: half fruits and vegetables, a quarter protein, a quarter grains, with a glass of milk or water beside it"
    >
      <circle cx="100" cy="104" r="94" fill="rgb(var(--panel))" stroke="rgb(var(--line))" strokeWidth="2" />
      <path d="M100,104 L100,18 A86,86 0 0,0 100,190 Z" fill={PLATE[0].color} />
      <path d="M100,104 L100,18 A86,86 0 0,1 186,104 Z" fill={PLATE[1].color} />
      <path d="M100,104 L186,104 A86,86 0 0,1 100,190 Z" fill={PLATE[2].color} />
      <path d="M100,16 L100,192 M100,104 L188,104" stroke="rgb(var(--panel2))" strokeWidth="4" />
      <rect x="192" y="14" width="22" height="34" rx="2" fill={PLATE[3].color} />
    </svg>
  );
}
