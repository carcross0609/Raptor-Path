import { useEffect, useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db';
import { formatDate, todayISO } from '../lib/dates';
import { PHASE_LABEL } from '../content/milestones';
import { Badge, Button, TextArea } from './ui';
import { SourceChip } from './SourceChip';
import type { Milestone } from '../types';

export async function toggleMilestone(m: Milestone) {
  await db.milestones.update(
    m.id,
    m.done ? { done: false, doneDate: undefined } : { done: true, doneDate: todayISO() },
  );
}

/** Modal dialog: details, done toggle, notes and linked facts for one milestone. */
export function MilestoneDetail({ milestone, onClose }: { milestone: Milestone; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [notes, setNotes] = useState(milestone.notes ?? '');
  const facts = useLiveQuery(() => db.facts.bulkGet(milestone.sourceIds ?? []), [milestone.sourceIds]);
  const live = useLiveQuery(() => db.milestones.get(milestone.id), [milestone.id]);
  const done = live?.done ?? milestone.done;

  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) {
      if (typeof d.showModal === 'function') d.showModal();
      else d.setAttribute('open', '');
    }
  }, []);

  const save = async () => {
    await db.milestones.update(milestone.id, { notes: notes.trim() || undefined });
    onClose();
  };

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onCancel={onClose}
      aria-labelledby="ms-title"
      className="w-[min(560px,92vw)] rounded-xl border border-line bg-panel p-0 text-ink backdrop:bg-black/60"
    >
      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <h2 id="ms-title" className="text-lg font-semibold">
            {milestone.title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded p-1 text-muted hover:text-ink"
          >
            ✕
          </button>
        </div>
        <div className="mt-2 flex flex-wrap gap-2 text-sm">
          <Badge>{PHASE_LABEL[milestone.phase]}</Badge>
          {milestone.critical && <Badge tone="danger">Critical</Badge>}
          {milestone.gate && <Badge tone="accent">The gate</Badge>}
          {milestone.estimate && <Badge tone="warn">Estimate</Badge>}
        </div>
        <dl className="mt-3 grid grid-cols-2 gap-2 text-sm">
          {milestone.dueDate && (
            <div>
              <dt className="text-muted">Hard deadline</dt>
              <dd className="font-medium">{formatDate(milestone.dueDate)}</dd>
            </div>
          )}
          {milestone.targetDate && (
            <div>
              <dt className="text-muted">Target</dt>
              <dd className="font-medium">{formatDate(milestone.targetDate)}</dd>
            </div>
          )}
          {done && live?.doneDate && (
            <div>
              <dt className="text-muted">Done on</dt>
              <dd className="font-medium">{formatDate(live.doneDate)}</dd>
            </div>
          )}
        </dl>
        <div className="mt-4">
          <Button
            variant={done ? 'secondary' : 'primary'}
            onClick={() => toggleMilestone(live ?? milestone)}
            aria-pressed={done}
          >
            {done ? '✓ Done (mark open)' : 'Mark done'}
          </Button>
        </div>
        <TextArea label="Notes" className="mt-4" value={notes} onChange={(e) => setNotes(e.target.value)} />
        {facts && facts.filter(Boolean).length > 0 && (
          <div className="mt-4">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-muted">Linked facts</h3>
            <ul className="mt-2 space-y-2 text-sm">
              {facts.map((f) =>
                f ? (
                  <li key={f.id}>
                    {f.statement} <SourceChip fact={f} />
                  </li>
                ) : null,
              )}
            </ul>
          </div>
        )}
        <div className="mt-5 flex justify-end gap-2">
          <Button onClick={onClose}>Cancel</Button>
          <Button variant="primary" onClick={save}>
            Save notes
          </Button>
        </div>
      </div>
    </dialog>
  );
}
