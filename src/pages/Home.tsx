import { useRef, type CSSProperties, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db';
import { useMilestones, useNow, useSettings } from '../hooks';
import { countdown, formatDate, todayISO } from '../lib/dates';
import { flightTotals, pcsmEligibleHours, practiceStreak, sortByDate } from '../lib/calc';
import { cx } from '../components/ui';
import { HeroScene } from '../components/HeroScene';
import { CountUp, MaskedLines, Reveal, useScrollProgress } from '../components/motion';
import { AttitudeIndicator } from '../practice/visuals';
import type { Milestone } from '../types';

const STATEMENT =
  'Every hour in the air, every drill you run and every deadline you meet moves you one step closer to the flight line.';
const STATEMENT_WORDS = STATEMENT.split(' ');

/** The title page: a cinematic opening that hands off to the Dashboard. */
export default function Home() {
  const now = useNow(60_000);
  const today = todayISO(now);
  const [settings] = useSettings();
  const milestones = useMilestones();
  const flights = useLiveQuery(() => db.flights.toArray(), []);
  const practice = useLiveQuery(() => db.practice.toArray(), []);

  const open = sortByDate((milestones ?? []).filter((m) => !m.done));
  const nextCritical = open.find((m) => m.critical && m.dueDate && m.dueDate >= today);
  const eligible = pcsmEligibleHours(flightTotals(flights ?? []).total, settings.pcsmFlightHourCap);
  const streak = practiceStreak(practice ?? [], today);
  const daysLeft = nextCritical?.dueDate ? countdown(nextCritical.dueDate, now).days : null;
  const greeting = now.getHours() < 12 ? 'morning' : now.getHours() < 18 ? 'afternoon' : 'evening';
  const commissionYear = settings.plannedCommission.slice(0, 4);
  const heroRef = useRef<HTMLElement>(null);
  const statementRef = useRef<HTMLElement>(null);
  useScrollProgress(heroRef, 'exit');
  useScrollProgress(statementRef, 'pin');

  return (
    <>
      {/* ---------- Hero ---------- */}
      <section
        ref={heroRef}
        aria-labelledby="hero-title"
        className="theme-dark relative -mt-16 ml-[calc(50%-50vw)] flex min-h-[100svh] w-screen flex-col overflow-hidden"
      >
        <HeroScene />
        <div aria-hidden="true" className="hero-dim pointer-events-none absolute inset-0 bg-[#010101]" />
        <div className="hero-copy relative mx-auto flex w-full max-w-7xl flex-1 flex-col px-5 pb-8 pt-28 lg:px-10">
          <div className="flex flex-1 flex-col items-center justify-center text-center">
            <p className="eyebrow page-in mb-7 text-muted" style={{ animationDelay: '0.1s' }}>
              Good {greeting}, {settings.name || 'Cadet'}
            </p>
            <h1 id="hero-title" className="display max-w-[15ch] text-[clamp(2.8rem,8vw,7.75rem)] text-ink">
              <MaskedLines lines={['From the classroom', 'to the flight line']} step={110} />
            </h1>
          </div>

          <div
            className="page-in mt-10 flex flex-wrap items-end justify-between gap-6 border-t border-line pt-6"
            style={{ animationDelay: '0.6s' }}
          >
            <Countdown milestone={nextCritical} now={now} />
            <div className="hidden items-center gap-3 text-muted sm:flex">
              <span className="eyebrow">Scroll</span>
              <span className="scroll-cue block h-10 w-px bg-line" aria-hidden="true" />
            </div>
          </div>
        </div>
      </section>

      {/* ---------- Pinned statement: words light up as you scroll ---------- */}
      <section
        ref={statementRef}
        aria-labelledby="statement-title"
        className="theme-dark relative ml-[calc(50%-50vw)] h-[240vh] w-screen"
      >
        <div className="sticky top-0 flex h-[100svh] items-center">
          <div className="mx-auto w-full max-w-6xl px-5 lg:px-10">
            <p className="eyebrow mb-8 flex items-center gap-3 text-muted">
              <span className="font-mono text-accent">01</span>
              <span aria-hidden="true" className="h-px w-8 bg-line" />
              <span id="statement-title">Mission</span>
            </p>
            <p className="sr-only">{STATEMENT}</p>
            <p
              aria-hidden="true"
              className="text-[clamp(2rem,4.8vw,4.5rem)] font-medium leading-[1.06] tracking-[-0.03em] text-ink"
            >
              {STATEMENT_WORDS.map((w, i) => (
                <span
                  key={i}
                  data-w={w}
                  className="statement-word mr-[0.26em] inline-block"
                  style={{ '--i': i, '--n': STATEMENT_WORDS.length } as CSSProperties}
                />
              ))}
            </p>
            <div className="mt-12 flex items-center gap-6">
              <div className="h-px flex-1 bg-line">
                <div className="statement-bar h-px bg-accent" />
              </div>
              <Link to="/timeline" className="eyebrow nudge sweep shrink-0 text-ink">
                Class of {commissionYear} <span className="arrow text-accent">→</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- Dashboard hand-off (bone band) ---------- */}
      <Reveal motion="wipe" className="theme-light relative ml-[calc(50%-50vw)] w-screen py-24">
        <section aria-labelledby="cta-title" className="mx-auto max-w-7xl px-5 lg:px-10">
          <p className="eyebrow mb-4 flex items-center gap-3 text-muted">
            <span className="font-mono text-accent">02</span>
            <span aria-hidden="true" className="h-px w-8 bg-line" />
            Dashboard
          </p>
          <div className="flex flex-wrap items-end justify-between gap-8">
            <h2 id="cta-title" className="display max-w-[14ch] text-5xl text-ink md:text-7xl">
              Everything in one place
            </h2>
            <Link
              to="/dashboard"
              className="nudge inline-flex items-center gap-3 bg-ink px-6 py-4 text-sm font-medium text-bg transition-colors duration-300 hover:bg-accent hover:text-accentInk"
            >
              Open dashboard <span className="arrow">→</span>
            </Link>
          </div>
          <dl className="mt-14 grid gap-px border border-line bg-line sm:grid-cols-3">
            <Headline label="Days to next deadline" value={daysLeft} />
            <Headline label="PCSM-eligible flight hours" value={eligible} decimals={1} />
            <Headline label="Day practice streak" value={streak} />
          </dl>
        </section>
      </Reveal>

      {/* ---------- Systems grid ---------- */}
      <SectionHead index="03" label="Systems" title="Train every system" />
      <div className="grid auto-rows-[15rem] gap-3 md:grid-cols-3 md:auto-rows-[17rem]">
        <SystemTile to="/practice" label="Practice drills" index="01" className="md:row-span-2">
          <div className="absolute inset-0 flex items-center justify-center p-10 opacity-90">
            <AttitudeIndicator pitch={8} bank={-25} size={220} />
          </div>
        </SystemTile>
        <SystemTile to="/course" label="Course" index="02">
          <GridArt variant="lines" />
        </SystemTile>
        <SystemTile to="/logs" label="Logbooks" index="03">
          <GridArt variant="bars" />
        </SystemTile>
        <SystemTile to="/estimator" label="Estimator" index="04">
          <GridArt variant="curve" />
        </SystemTile>
        <SystemTile to="/facts" label="Facts and sources" index="05">
          <GridArt variant="dots" />
        </SystemTile>
      </div>
    </>
  );
}

function Headline({
  label,
  value,
  decimals = 0,
}: {
  label: string;
  value: number | null;
  decimals?: number;
}) {
  return (
    <div className="bg-bg p-6">
      <dt className="eyebrow text-muted">{label}</dt>
      <dd className="mt-3 font-mono text-6xl font-medium tracking-tighter text-ink">
        {value === null ? '—' : <CountUp value={value} decimals={decimals} />}
      </dd>
    </div>
  );
}

function SectionHead({
  index,
  label,
  title,
  action,
}: {
  index: string;
  label: string;
  title: string;
  action?: ReactNode;
}) {
  return (
    <Reveal className="relative mb-8 mt-24 flex flex-wrap items-end justify-between gap-4 pb-6">
      <span aria-hidden="true" className="rule absolute inset-x-0 bottom-0 h-px bg-line" />
      <div>
        <p className="eyebrow mb-4 flex items-center gap-3 text-muted">
          <span className="font-mono text-accent">{index}</span>
          <span aria-hidden="true" className="h-px w-8 bg-line" />
          {label}
        </p>
        <h2 className="display text-4xl text-ink md:text-6xl">{title}</h2>
      </div>
      {action}
    </Reveal>
  );
}

function SystemTile({
  to,
  label,
  index,
  children,
  className,
}: {
  to: string;
  label: string;
  index: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Reveal className={cx('h-full', className)}>
      <Link
        to={to}
        className="tile-zoom nudge group relative block h-full overflow-hidden border border-line bg-panel"
      >
        <div aria-hidden="true" className="tile-media absolute inset-0">
          {children}
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-bg/90 via-transparent to-transparent" />
        <span className="absolute left-4 top-4 font-mono text-xs text-muted">{index}</span>
        <span className="absolute bottom-4 left-4 right-4 flex items-end justify-between text-lg font-medium tracking-tight text-ink">
          {label}
          <span aria-hidden="true" className="arrow text-accent">
            →
          </span>
        </span>
      </Link>
    </Reveal>
  );
}

/** Small generated art for the system tiles. */
function GridArt({ variant }: { variant: 'lines' | 'bars' | 'curve' | 'dots' }) {
  const stroke = 'rgb(var(--ink) / 0.35)';
  const accent = 'rgb(var(--accent))';
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 300 180"
      preserveAspectRatio="xMidYMid slice"
      className="h-full w-full"
    >
      {Array.from({ length: 7 }, (_, i) => (
        <line
          key={`g${i}`}
          x1={i * 50}
          y1="0"
          x2={i * 50}
          y2="180"
          stroke="rgb(var(--line))"
          strokeWidth="0.5"
        />
      ))}
      {variant === 'lines' &&
        Array.from({ length: 9 }, (_, i) => (
          <line
            key={i}
            x1="40"
            y1={30 + i * 14}
            x2={i === 0 ? 180 : 260 - ((i * 37) % 90)}
            y2={30 + i * 14}
            stroke={i === 0 ? accent : stroke}
            strokeWidth={i === 0 ? 3 : 2}
          />
        ))}
      {variant === 'bars' &&
        [40, 65, 52, 80, 95, 70, 110, 120].map((h, i) => (
          <rect key={i} x={40 + i * 28} y={150 - h} width="16" height={h} fill={i === 7 ? accent : stroke} />
        ))}
      {variant === 'curve' && (
        <>
          <path
            d="M20 150 C 80 145, 110 120, 150 90 S 230 30, 285 25"
            fill="none"
            stroke={accent}
            strokeWidth="2"
          />
          <path
            d="M20 160 C 80 158, 120 140, 160 120 S 240 70, 285 60"
            fill="none"
            stroke={stroke}
            strokeWidth="1.5"
            strokeDasharray="4 5"
          />
        </>
      )}
      {variant === 'dots' &&
        Array.from({ length: 60 }, (_, i) => (
          <circle
            key={i}
            cx={30 + (i % 12) * 22}
            cy={35 + Math.floor(i / 12) * 26}
            r={i === 27 ? 4 : 2}
            fill={i === 27 ? accent : stroke}
          />
        ))}
    </svg>
  );
}

function Countdown({ milestone, now }: { milestone?: Milestone; now: Date }) {
  if (!milestone?.dueDate)
    return (
      <div>
        <p className="eyebrow text-muted">Next critical deadline</p>
        <p className="mt-2 text-ink">No open critical deadlines. Nice work.</p>
      </div>
    );
  const c = countdown(milestone.dueDate, now);
  const color = c.level === 'red' ? 'text-danger' : c.level === 'amber' ? 'text-warn' : 'text-accent';
  const value = c.showHours ? c.hours : c.days;
  const unit = c.showHours ? (c.hours === 1 ? 'hour' : 'hours') : c.days === 1 ? 'day' : 'days';
  return (
    <div className="flex flex-wrap items-end gap-x-8 gap-y-3">
      <div>
        <p className="eyebrow flex items-center gap-2 text-muted">
          <span
            aria-hidden="true"
            className={cx(
              'inline-block h-1.5 w-1.5',
              c.level === 'red' ? 'bg-danger' : c.level === 'amber' ? 'bg-warn' : 'bg-accent',
            )}
          />
          Next critical deadline
        </p>
        <div data-testid="countdown" aria-live="polite" className="mt-2 flex items-baseline gap-2">
          <span className={cx('font-mono text-5xl font-medium leading-none tracking-tighter', color)}>
            {value}
          </span>
          <span className={cx('eyebrow', color)}>{unit} left</span>
        </div>
      </div>
      <div className="border-l border-line pl-8">
        <p className="font-medium tracking-tight text-ink">{milestone.title}</p>
        <p className="text-sm text-muted">Due {formatDate(milestone.dueDate, 'EEE, MMM d')} · end of day</p>
      </div>
    </div>
  );
}
