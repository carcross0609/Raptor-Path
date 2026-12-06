import { useLiveQuery } from 'dexie-react-hooks';
import { Link } from 'react-router-dom';
import { db } from '../db';
import { useKv, useToday } from '../hooks';
import { parseISODate } from '../lib/dates';
import { SIM_SYLLABUS, STUDY_TOPICS } from '../content/study';
import { Badge, Card, cx, PageHeader, ProgressBar, Select, TextArea } from '../components/ui';
import type { ReadingItem } from '../types';

type StudyState = Record<string, { done: string[]; notes: string }>;

export default function Study() {
  const reading = useLiveQuery(() => db.reading.toArray(), []);
  const sims = useLiveQuery(() => db.sims.toArray(), []);
  const [study, setStudy] = useKv<StudyState>('study', {});
  const today = useToday();
  const currentTopic = STUDY_TOPICS[parseISODate(today).getMonth() % STUDY_TOPICS.length];

  const setReading = (r: ReadingItem, patch: Partial<ReadingItem>) => db.reading.update(r.id, patch);
  const topicState = (id: string) => study[id] ?? { done: [], notes: '' };
  const toggleSub = (id: string, sub: string) => {
    const s = topicState(id);
    const done = s.done.includes(sub) ? s.done.filter((d) => d !== sub) : [...s.done, sub];
    void setStudy({ ...study, [id]: { ...s, done } });
  };

  return (
    <>
      <PageHeader
        title="Reading and study"
        subtitle="The reading list, monthly topics and the sim syllabus."
      />

      <Card title="Reading list">
        <ul className="divide-y divide-line">
          {(reading ?? []).map((r) => (
            <li key={r.id} className="grid gap-2 py-3 sm:grid-cols-[1fr_160px]">
              <div>
                <p className="font-medium text-ink">
                  {r.url ? (
                    <a
                      href={r.url}
                      target="_blank"
                      rel="noreferrer"
                      className="underline decoration-line hover:text-accent"
                    >
                      {r.title}
                    </a>
                  ) : (
                    r.title
                  )}
                </p>
                {r.author && <p className="text-sm text-muted">{r.author}</p>}
                <TextArea
                  label="Notes"
                  className="mt-2"
                  value={r.notes ?? ''}
                  onChange={(e) => setReading(r, { notes: e.target.value })}
                  rows={2}
                />
              </div>
              <Select
                label="Status"
                value={r.status}
                onChange={(e) => setReading(r, { status: e.target.value as ReadingItem['status'] })}
                options={[
                  { value: 'notStarted', label: 'Not started' },
                  { value: 'reading', label: 'Reading' },
                  { value: 'done', label: 'Done' },
                ]}
              />
            </li>
          ))}
        </ul>
      </Card>

      <h2 className="mb-3 mt-6 text-lg font-semibold text-ink">Monthly study topics</h2>
      <div className="grid gap-4 md:grid-cols-2">
        {STUDY_TOPICS.map((t) => {
          const s = topicState(t.id);
          return (
            <Card
              key={t.id}
              title={t.title}
              className={cx(t.id === currentTopic.id && 'border-accent')}
              actions={t.id === currentTopic.id ? <Badge tone="accent">This month</Badge> : undefined}
            >
              <ProgressBar value={s.done.length} max={t.subtopics.length} label={`${t.title} progress`} />
              <ul className="mt-3 space-y-1">
                {t.subtopics.map((sub) => (
                  <li key={sub}>
                    <label className="flex items-center gap-2 text-sm text-ink">
                      <input
                        type="checkbox"
                        className="h-4 w-4"
                        checked={s.done.includes(sub)}
                        onChange={() => toggleSub(t.id, sub)}
                      />
                      <span className={s.done.includes(sub) ? 'text-muted line-through' : ''}>{sub}</span>
                    </label>
                  </li>
                ))}
              </ul>
              <TextArea
                label="Notes"
                className="mt-3"
                rows={2}
                value={s.notes}
                onChange={(e) => void setStudy({ ...study, [t.id]: { ...s, notes: e.target.value } })}
              />
            </Card>
          );
        })}
      </div>

      <Card
        title="Sim syllabus"
        className="mt-6"
        actions={
          <Link to="/logs#sims" className="text-sm text-accent underline">
            Sim log
          </Link>
        }
      >
        <ul className="divide-y divide-line">
          {SIM_SYLLABUS.map((s) => {
            const mine = (sims ?? []).filter((x) => x.syllabusBlock === s.block);
            const minutes = mine.reduce((n, x) => n + x.minutes, 0);
            const last = [...mine].sort((a, b) => b.date.localeCompare(a.date))[0];
            return (
              <li key={s.block} className="py-3">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="font-medium text-ink">{s.title}</p>
                  <p className="font-mono text-xs text-muted">
                    {mine.length} sessions · {minutes} min{last ? ` · last grade ${last.grade}` : ''}
                  </p>
                </div>
                <p className="text-sm text-muted">{s.goal}</p>
                {last && <p className="mt-1 text-sm text-warn">Fix next time: {last.fixNextTime}</p>}
              </li>
            );
          })}
        </ul>
      </Card>
    </>
  );
}
