import { useState } from 'react';
import { useMilestones, useToday } from '../hooks';
import { formatDate } from '../lib/dates';
import { isOverdue, milestoneDate, sortByDate } from '../lib/calc';
import { PHASES } from '../content/milestones';
import { MilestoneDetail, toggleMilestone } from '../components/MilestoneDetail';
import { Badge, Card, cx, EmptyState, PageHeader, ProgressBar } from '../components/ui';
import type { Milestone } from '../types';

type Filter = 'all' | 'open' | 'done' | 'critical' | 'overdue';
const FILTERS: { id: Filter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'open', label: 'Open' },
  { id: 'done', label: 'Done' },
  { id: 'critical', label: 'Critical' },
  { id: 'overdue', label: 'Overdue' },
];

export default function Checklist() {
  const milestones = useMilestones();
  const today = useToday();
  const [filter, setFilter] = useState<Filter>('all');
  const [selected, setSelected] = useState<Milestone | null>(null);
  const all = sortByDate(milestones ?? []);
  const doneCount = all.filter((m) => m.done).length;

  const pass = (m: Milestone) =>
    filter === 'all' ||
    (filter === 'open' && !m.done) ||
    (filter === 'done' && m.done) ||
    (filter === 'critical' && !!m.critical) ||
    (filter === 'overdue' && isOverdue(m, today));

  return (
    <>
      <PageHeader title="Checklist" subtitle={`${doneCount} of ${all.length} milestones done`} />
      <Card className="mb-4">
        <ProgressBar value={doneCount} max={all.length || 1} label="Overall progress" />
        <div role="group" aria-label="Filter milestones" className="mt-4 flex flex-wrap gap-2">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              aria-pressed={filter === f.id}
              onClick={() => setFilter(f.id)}
              className={cx(
                'rounded-full border px-3 py-1 text-sm',
                filter === f.id
                  ? 'border-accent bg-accent text-accentInk'
                  : 'border-line text-muted hover:text-ink',
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
      </Card>
      <div className="space-y-4">
        {PHASES.map((p) => {
          const items = all.filter((m) => m.phase === p.id);
          const shown = items.filter(pass);
          if (!items.length || !shown.length) return null;
          const done = items.filter((m) => m.done).length;
          return (
            <Card key={p.id} title={`${p.label} · ${done}/${items.length}`}>
              <ProgressBar value={done} max={items.length} label={`${p.label} progress`} />
              <ul className="mt-3 divide-y divide-line">
                {shown.map((m) => {
                  const overdue = isOverdue(m, today);
                  return (
                    <li key={m.id} className="flex items-center gap-3 py-2">
                      <input
                        type="checkbox"
                        checked={m.done}
                        onChange={() => toggleMilestone(m)}
                        aria-label={`Mark "${m.title}" ${m.done ? 'not done' : 'done'}`}
                        className="h-5 w-5 shrink-0 accent-[rgb(var(--accent))]"
                      />
                      <button
                        type="button"
                        onClick={() => setSelected(m)}
                        className="flex flex-1 flex-wrap items-center gap-2 text-left text-sm"
                      >
                        <span className={cx(m.done ? 'text-muted line-through' : 'text-ink')}>{m.title}</span>
                        {m.critical && <Badge tone="danger">Critical</Badge>}
                        {overdue && <Badge tone="warn">Overdue</Badge>}
                        {m.notes && <Badge>Notes</Badge>}
                      </button>
                      <span className="whitespace-nowrap font-mono text-xs text-muted">
                        {m.dueDate ? 'Due ' : ''}
                        {formatDate(milestoneDate(m), 'MMM d, yyyy')}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </Card>
          );
        })}
        {all.filter(pass).length === 0 && <EmptyState title="Nothing matches this filter." />}
      </div>
      {selected && <MilestoneDetail milestone={selected} onClose={() => setSelected(null)} />}
    </>
  );
}
