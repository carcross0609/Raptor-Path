import { useLiveQuery } from 'dexie-react-hooks';
import { Link } from 'react-router-dom';
import { db } from '../db';
import { todayISO } from '../lib/dates';
import { Badge, Card, cx, PageHeader, TextInput } from '../components/ui';
import type { MedicalItem, TrackerStatus } from '../types';

const STATUSES: { id: TrackerStatus; label: string }[] = [
  { id: 'notStarted', label: 'Not started' },
  { id: 'scheduled', label: 'Scheduled' },
  { id: 'done', label: 'Done' },
];

export default function Medical() {
  const items = useLiveQuery(() => db.medical.toArray(), []);
  const checks = (items ?? []).filter((i) => i.kind !== 'tracker');
  const trackers = (items ?? []).filter((i) => i.kind === 'tracker');

  const toggle = (i: MedicalItem) =>
    db.medical.update(i.id, { done: !i.done, date: !i.done ? todayISO() : undefined });
  const setStatus = (i: MedicalItem, status: TrackerStatus) =>
    db.medical.update(i.id, { status, done: status === 'done' });
  const setField = (i: MedicalItem, patch: Partial<MedicalItem>) => db.medical.update(i.id, patch);

  return (
    <>
      <PageHeader title="Medical checklist" subtitle="A records tracker. No file uploads, no diagnoses." />
      <div
        role="note"
        className="mb-4 rounded-xl border-2 border-warn/70 bg-panel p-4 text-sm font-medium text-warn"
      >
        Always answer medical forms truthfully. This page is not medical advice; follow official guidance and
        talk to Det 805 and your doctor.
      </div>

      <Card title="Checklist">
        <ul className="divide-y divide-line">
          {checks.map((i) => (
            <li key={i.id} className="flex flex-wrap items-center gap-3 py-3">
              <input
                type="checkbox"
                checked={i.done}
                onChange={() => toggle(i)}
                className="h-5 w-5"
                aria-label={i.title}
                id={`med-${i.id}`}
              />
              <label
                htmlFor={`med-${i.id}`}
                className={cx('flex-1 text-sm', i.done ? 'text-muted line-through' : 'text-ink')}
              >
                {i.title} {i.kind === 'reminder' && <Badge tone="warn">Reminder</Badge>}
              </label>
              <TextInput
                label="Notes"
                className="w-full sm:w-64"
                value={i.notes ?? ''}
                onChange={(e) => setField(i, { notes: e.target.value })}
              />
            </li>
          ))}
        </ul>
        <p className="mt-2 text-xs text-muted">The prescription item is a reminder, not a medication log.</p>
      </Card>

      <Card title="Screening status" className="mt-4">
        <div className="space-y-4">
          {trackers.map((t) => (
            <div key={t.id} className="rounded-lg border border-line bg-panel2 p-3">
              <p className="font-medium text-ink">{t.title}</p>
              <div role="radiogroup" aria-label={`${t.title} status`} className="mt-2 flex flex-wrap gap-2">
                {STATUSES.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    role="radio"
                    aria-checked={(t.status ?? 'notStarted') === s.id}
                    onClick={() => setStatus(t, s.id)}
                    className={cx(
                      'rounded-full border px-3 py-1 text-sm',
                      (t.status ?? 'notStarted') === s.id
                        ? s.id === 'done'
                          ? 'border-ok bg-ok text-bg'
                          : 'border-accent bg-accent text-accentInk'
                        : 'border-line text-muted',
                    )}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
              <div className="mt-2 grid gap-2 sm:grid-cols-2">
                <TextInput
                  label="Date"
                  type="date"
                  value={t.date ?? ''}
                  onChange={(e) => setField(t, { date: e.target.value || undefined })}
                />
                <TextInput
                  label="Notes"
                  value={t.notes ?? ''}
                  onChange={(e) => setField(t, { notes: e.target.value })}
                />
              </div>
            </div>
          ))}
        </div>
        <p className="mt-3 text-sm text-muted">
          Order: DoDMERB, then Flying Class I, then Medical Flight Screening.{' '}
          <Link to="/course/medical" className="text-accent underline">
            Read the medical module
          </Link>
          .
        </p>
      </Card>
    </>
  );
}
