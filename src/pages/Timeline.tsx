import { useMemo, useState } from 'react';
import { differenceInCalendarDays } from 'date-fns';
import { useMilestones, useSettings, useToday } from '../hooks';
import { formatDate, parseISODate } from '../lib/dates';
import { milestoneDate, sortByDate } from '../lib/calc';
import { PHASES, PHASE_LABEL } from '../content/milestones';
import { MilestoneDetail } from '../components/MilestoneDetail';
import { Badge, Card, cx, PageHeader, Tabs } from '../components/ui';
import type { Milestone } from '../types';

const START = '2026-12-01';
const END = '2034-06-30';
const PX_PER_DAY = 1.1;

export default function Timeline() {
  const milestones = useMilestones();
  const [settings] = useSettings();
  const today = useToday();
  const [selected, setSelected] = useState<Milestone | null>(null);
  const [view, setView] = useState<'chart' | 'list'>(() =>
    typeof window !== 'undefined' && window.innerWidth < 768 ? 'list' : 'chart',
  );
  const sorted = useMemo(() => sortByDate(milestones ?? []), [milestones]);

  return (
    <>
      <PageHeader
        title="Timeline"
        subtitle="December 2026 through 2034. The Rated Board is the one gate that decides the path."
      />
      {settings.fifthYear && (
        <div role="status" className="mb-4 rounded-xl border border-warn/60 bg-panel p-3 text-sm text-warn">
          4+1 MEng is on: every milestone from the Rated Board onward is shifted one year later. Turn it off
          in Settings.
        </div>
      )}
      <Tabs
        label="Timeline view"
        value={view}
        onChange={setView}
        tabs={[
          { id: 'chart', label: 'Timeline' },
          { id: 'list', label: 'List' },
        ]}
      />
      <div role="tabpanel" id={`panel-${view}`} aria-labelledby={`tab-${view}`}>
        {view === 'chart' ? (
          <Chart milestones={sorted} today={today} onSelect={setSelected} />
        ) : (
          <List milestones={sorted} today={today} onSelect={setSelected} />
        )}
      </div>
      {selected && <MilestoneDetail milestone={selected} onClose={() => setSelected(null)} />}
    </>
  );
}

const x = (iso: string) => differenceInCalendarDays(parseISODate(iso), parseISODate(START)) * PX_PER_DAY;

function Chart({
  milestones,
  today,
  onSelect,
}: {
  milestones: Milestone[];
  today: string;
  onSelect: (m: Milestone) => void;
}) {
  const width = x(END) + 40;
  const years = Array.from({ length: 8 }, (_, i) => 2027 + i);
  // Stagger markers into lanes so labels don't collide.
  const lanes: number[] = [];
  const laneOf = new Map<string, number>();
  for (const m of milestones) {
    const d = milestoneDate(m);
    if (!d) continue;
    const px = x(d);
    let lane = 0;
    while (lanes[lane] !== undefined && px - lanes[lane] < 150) lane++;
    lanes[lane] = px;
    laneOf.set(m.id, lane);
  }
  const laneCount = Math.max(4, lanes.length);
  const height = 70 + laneCount * 34;
  return (
    <Card className="overflow-hidden p-0">
      <div
        className="overflow-x-auto"
        tabIndex={0}
        role="region"
        aria-label="Horizontal timeline, scroll sideways"
      >
        <div className="relative" style={{ width, height }}>
          {PHASES.map((p) => (
            <div
              key={p.id}
              className="absolute top-0 rounded-b-md px-2 py-1 text-xs font-semibold text-white"
              style={{
                left: x(p.start),
                width: Math.max(40, x(p.end) - x(p.start)),
                background: p.color,
                opacity: 0.85,
              }}
            >
              <span className="block truncate">{p.label}</span>
            </div>
          ))}
          {years.map((y) => (
            <div
              key={y}
              className="absolute top-7 h-full border-l border-dashed border-line text-[11px] text-muted"
              style={{ left: x(`${y}-01-01`) }}
            >
              <span className="ml-1">{y}</span>
            </div>
          ))}
          {today >= START && today <= END && (
            <div className="absolute top-7 h-full border-l-2 border-accent" style={{ left: x(today) }}>
              <span className="ml-1 text-[11px] font-semibold text-accent">Today</span>
            </div>
          )}
          {milestones.map((m) => {
            const d = milestoneDate(m);
            if (!d) return null;
            const lane = laneOf.get(m.id) ?? 0;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => onSelect(m)}
                className={cx(
                  'absolute flex max-w-[150px] items-center gap-1 rounded-md border px-1.5 py-0.5 text-left text-[11px] leading-tight',
                  m.gate
                    ? 'border-accent bg-accent text-accentInk shadow-[0_0_12px_rgb(var(--accent)/0.6)]'
                    : m.done
                      ? 'border-ok/60 bg-panel2 text-muted'
                      : m.critical
                        ? 'border-danger/70 bg-panel text-ink'
                        : 'border-line bg-panel text-ink',
                )}
                style={{ left: x(d), top: 56 + lane * 34 }}
                aria-label={`${m.title}, ${formatDate(d)}${m.done ? ', done' : ''}${m.gate ? ', the Rated Board gate' : ''}`}
              >
                <span aria-hidden="true">{m.done ? '✓' : m.gate ? '★' : '◆'}</span>
                <span className="truncate">{m.title}</span>
              </button>
            );
          })}
        </div>
      </div>
    </Card>
  );
}

function List({
  milestones,
  today,
  onSelect,
}: {
  milestones: Milestone[];
  today: string;
  onSelect: (m: Milestone) => void;
}) {
  return (
    <ol className="relative ml-3 border-l border-line">
      {milestones.map((m) => {
        const d = milestoneDate(m);
        const past = d && d < today;
        return (
          <li key={m.id} className="mb-3 ml-4">
            <span
              className={cx(
                'absolute -left-[7px] mt-1.5 h-3 w-3 rounded-full border',
                m.gate ? 'border-accent bg-accent' : m.done ? 'border-ok bg-ok' : 'border-line bg-panel',
              )}
              aria-hidden="true"
            />
            <button
              type="button"
              onClick={() => onSelect(m)}
              className={cx(
                'w-full rounded-lg border bg-panel p-3 text-left',
                m.gate ? 'border-accent' : 'border-line hover:border-accent',
              )}
            >
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs text-muted">{formatDate(d)}</span>
                <Badge>{PHASE_LABEL[m.phase]}</Badge>
                {m.gate && <Badge tone="accent">Gate</Badge>}
                {m.critical && <Badge tone="danger">Critical</Badge>}
                {m.estimate && <Badge tone="warn">Est.</Badge>}
                {m.done && <Badge tone="ok">Done</Badge>}
                {past && !m.done && <Badge tone="warn">Past date</Badge>}
              </div>
              <p className={cx('mt-1 text-sm font-medium', m.done ? 'text-muted line-through' : 'text-ink')}>
                {m.title}
              </p>
            </button>
          </li>
        );
      })}
    </ol>
  );
}
