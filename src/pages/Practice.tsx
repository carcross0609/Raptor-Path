import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { db } from '../db';
import { randomSeed } from '../lib/rng';
import { isDue, reviewCard, type ReviewGrade, DEFAULT_EASE } from '../lib/srs';
import { formatDate } from '../lib/dates';
import { newId } from '../lib/id';
import { practiceStreak } from '../lib/calc';
import { useToday } from '../hooks';
import { DRILLS, itemFactory } from '../practice/drills';
import { DrillRunner, type Mode } from '../practice/DrillRunner';
import {
  Badge,
  Button,
  Card,
  ChartFrame,
  cx,
  EmptyState,
  PageHeader,
  Select,
  TextArea,
  TextInput,
} from '../components/ui';
import { useChartColors } from '../components/chartColors';
import type { DrillKind, PracticeResult } from '../types';

export default function Practice() {
  const { drill } = useParams();
  const info = DRILLS.find((d) => d.id === drill);
  return info ? <DrillPage drill={info.id} /> : <Hub />;
}

function Hub() {
  const results = useLiveQuery(() => db.practice.toArray(), []);
  const today = useToday();
  const streak = practiceStreak(results ?? [], today);
  return (
    <>
      <PageHeader
        title="Practice"
        subtitle={
          <>
            Original, generated items for building speed. Not real AFOQT or TBAS questions. Use the{' '}
            <a
              className="text-accent underline"
              href="https://access.afpc.af.mil/pcsmdmz/Form%20T.HTML"
              target="_blank"
              rel="noreferrer"
            >
              official prep materials
            </a>{' '}
            too. Streak: {streak} day{streak === 1 ? '' : 's'}.
          </>
        }
      />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {DRILLS.map((d, i) => {
          const mine = (results ?? [])
            .filter((r) => r.drill === d.id)
            .sort((a, b) => a.date.localeCompare(b.date));
          const last = mine[mine.length - 1];
          return (
            <Link
              key={d.id}
              to={`/practice/${d.id}`}
              className="nudge group flex flex-col border border-line bg-panel p-5 transition-colors duration-300 hover:border-ink"
            >
              <h2 className="flex items-baseline gap-3 text-xl font-medium tracking-tight text-ink">
                {d.title}
                <span aria-hidden="true" className="ml-auto font-mono text-xs text-muted">
                  {String(i + 1).padStart(2, '0')}
                </span>
              </h2>
              <p className="mb-4 mt-2 text-sm text-muted">{d.blurb}</p>
              {d.practiceOnly && <p className="mt-1 text-xs font-medium text-warn">{d.practiceOnly}</p>}
              <p className="mt-auto flex items-center justify-between gap-2 border-t border-line pt-3 text-xs text-muted">
                <span>
                  {last
                    ? `Last: ${Math.round((last.correct / last.attempted) * 100)}% · ${last.avgSecondsPerItem}s/item · ${formatDate(last.date)}`
                    : 'No sets yet'}
                </span>
                <span aria-hidden="true" className="arrow text-base text-accent">
                  →
                </span>
              </p>
            </Link>
          );
        })}
      </div>
      <History results={results ?? []} />
    </>
  );
}

function History({ results, drill }: { results: PracticeResult[]; drill?: DrillKind }) {
  const c = useChartColors();
  const [which, setWhich] = useState<DrillKind>(drill ?? 'math');
  const data = useMemo(() => {
    const byDate = new Map<string, { attempted: number; correct: number; secs: number }>();
    for (const r of results.filter((x) => x.drill === which)) {
      const d = byDate.get(r.date) ?? { attempted: 0, correct: 0, secs: 0 };
      d.attempted += r.attempted;
      d.correct += r.correct;
      d.secs += r.avgSecondsPerItem * r.attempted;
      byDate.set(r.date, d);
    }
    return [...byDate.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, d]) => ({
        date: date.slice(5),
        accuracy: Math.round((d.correct / d.attempted) * 100),
        seconds: Math.round((d.secs / d.attempted) * 10) / 10,
      }));
  }, [results, which]);
  const title = DRILLS.find((d) => d.id === which)?.title ?? '';
  return (
    <Card
      title="Progress over time"
      className="mt-4"
      actions={
        !drill && (
          <Select
            label="Drill"
            value={which}
            onChange={(e) => setWhich(e.target.value as DrillKind)}
            options={DRILLS.map((d) => ({ value: d.id, label: d.title }))}
          />
        )
      }
    >
      {data.length === 0 ? (
        <EmptyState title={`No ${title} sets yet.`} />
      ) : (
        <ChartFrame
          label={`${title}: accuracy and seconds per item over time`}
          summary={`Latest accuracy ${data[data.length - 1].accuracy}%, ${data[data.length - 1].seconds} seconds per item`}
          height={240}
        >
          <ResponsiveContainer>
            <LineChart data={data}>
              <CartesianGrid stroke={c.line} strokeDasharray="3 3" />
              <XAxis dataKey="date" stroke={c.muted} tick={{ fill: c.muted, fontSize: 12 }} />
              <YAxis
                yAxisId="a"
                domain={[0, 100]}
                stroke={c.muted}
                tick={{ fill: c.muted, fontSize: 12 }}
                unit="%"
              />
              <YAxis
                yAxisId="s"
                orientation="right"
                stroke={c.muted}
                tick={{ fill: c.muted, fontSize: 12 }}
                unit="s"
              />
              <Tooltip contentStyle={{ background: c.panel, border: `1px solid ${c.line}`, color: c.ink }} />
              <Legend wrapperStyle={{ color: c.muted, fontSize: 12 }} />
              <Line yAxisId="a" dataKey="accuracy" name="Accuracy (%)" stroke={c.accent} strokeWidth={2} />
              <Line
                yAxisId="s"
                dataKey="seconds"
                name="Seconds per item"
                stroke={c.warn}
                strokeWidth={2}
                strokeDasharray="5 3"
              />
            </LineChart>
          </ResponsiveContainer>
        </ChartFrame>
      )}
    </Card>
  );
}

function DrillPage({ drill }: { drill: DrillKind }) {
  const info = DRILLS.find((d) => d.id === drill)!;
  const navigate = useNavigate();
  const results = useLiveQuery(() => db.practice.where('drill').equals(drill).toArray(), [drill]);
  const cards = useLiveQuery(() => db.vocab.toArray(), []);
  const [mode, setMode] = useState<Mode>('drill');
  const [count, setCount] = useState(10);
  const [seedText, setSeedText] = useState('');
  const [running, setRunning] = useState<{ seed: number; run: number } | null>(null);
  const [runCounter, setRunCounter] = useState(0);
  const [vocabTab, setVocabTab] = useState<'review' | 'quiz'>('review');

  const start = (seed?: number) => {
    const s =
      seed ?? (seedText.trim() && Number.isFinite(Number(seedText)) ? Number(seedText) : randomSeed());
    setSeedText(String(s));
    setRunCounter((n) => n + 1);
    setRunning({ seed: s, run: runCounter + 1 });
  };

  const factory = useMemo(
    () => (running ? itemFactory(drill, running.seed, cards ?? []) : null),
    // Rebuild only when the cards first load, not on every SRS update mid-drill.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [running, drill, cards === undefined],
  );

  return (
    <>
      <PageHeader
        title={info.title}
        subtitle={info.blurb}
        actions={
          <Button variant="ghost" onClick={() => navigate('/practice')}>
            ← All drills
          </Button>
        }
      />
      {info.practiceOnly && (
        <div
          role="note"
          className="mb-4 rounded-xl border border-warn/60 bg-panel p-3 text-sm font-medium text-warn"
        >
          {info.practiceOnly}
        </div>
      )}

      {drill === 'vocab' && !running && (
        <div className="mb-4 flex gap-2" role="group" aria-label="Vocabulary mode">
          <Button
            variant={vocabTab === 'review' ? 'primary' : 'secondary'}
            aria-pressed={vocabTab === 'review'}
            onClick={() => setVocabTab('review')}
          >
            Flashcards (spaced repetition)
          </Button>
          <Button
            variant={vocabTab === 'quiz' ? 'primary' : 'secondary'}
            aria-pressed={vocabTab === 'quiz'}
            onClick={() => setVocabTab('quiz')}
          >
            Timed sets
          </Button>
        </div>
      )}

      {drill === 'vocab' && vocabTab === 'review' && !running ? (
        <VocabReview />
      ) : running && factory ? (
        <DrillRunner
          key={running.run}
          drill={drill}
          mode={mode}
          count={count}
          seed={running.seed}
          makeItem={factory}
          onFinish={() => setRunning(null)}
        />
      ) : (
        <Card title="Start a set">
          <fieldset>
            <legend className="mb-2 text-sm font-medium text-ink">Mode</legend>
            <div className="grid gap-2 sm:grid-cols-3">
              {(
                [
                  ['learn', 'Learn', 'Untimed, with explanations after each item.'],
                  ['drill', 'Drill', 'A timed set of 10–20 items.'],
                  ['sprint', 'Sprint', 'As many as you can in 5 minutes.'],
                ] as const
              ).map(([id, label, desc]) => (
                <label
                  key={id}
                  className={cx(
                    'cursor-pointer rounded-lg border p-3 focus-within:outline focus-within:outline-2 focus-within:outline-accent',
                    mode === id ? 'border-accent bg-panel2' : 'border-line',
                  )}
                >
                  <input
                    type="radio"
                    name="mode"
                    value={id}
                    checked={mode === id}
                    onChange={() => setMode(id)}
                    className="sr-only"
                  />
                  <span className="block font-medium text-ink">{label}</span>
                  <span className="text-xs text-muted">{desc}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {mode !== 'sprint' && (
              <Select
                label="Items"
                value={String(count)}
                onChange={(e) => setCount(Number(e.target.value))}
                options={[10, 15, 20].map((n) => ({ value: String(n), label: `${n} items` }))}
              />
            )}
            <TextInput
              label="Seed (optional)"
              inputMode="numeric"
              value={seedText}
              onChange={(e) => setSeedText(e.target.value)}
              hint="Use the same seed to replay a set exactly."
            />
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button variant="primary" onClick={() => start()} disabled={drill === 'vocab' && !cards?.length}>
              Start {mode}
            </Button>
            {seedText && (
              <Button onClick={() => start(Number(seedText))} disabled={!Number.isFinite(Number(seedText))}>
                Replay seed {seedText}
              </Button>
            )}
          </div>
        </Card>
      )}
      {!running && <History results={results ?? []} drill={drill} />}
    </>
  );
}

function VocabReview() {
  const today = useToday();
  const cards = useLiveQuery(() => db.vocab.toArray(), []);
  const due = useMemo(
    () =>
      (cards ?? [])
        .filter((c) => isDue(c, today))
        .sort((a, b) => a.dueOn.localeCompare(b.dueOn) || a.id.localeCompare(b.id)),
    [cards, today],
  );
  const [revealed, setRevealed] = useState(false);
  const [session, setSession] = useState({ reviewed: 0, correct: 0, started: Date.now() });
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({ word: '', definition: '', example: '' });
  const card = due[0];

  const grade = async (g: ReviewGrade) => {
    if (!card) return;
    await db.vocab.put(reviewCard(card, g, today));
    setRevealed(false);
    const next = {
      ...session,
      reviewed: session.reviewed + 1,
      correct: session.correct + (g === 'again' ? 0 : 1),
    };
    setSession(next);
  };

  const saveSession = async () => {
    if (!session.reviewed) return;
    await db.practice.add({
      id: newId('pr'),
      date: today,
      drill: 'vocab',
      attempted: session.reviewed,
      correct: session.correct,
      avgSecondsPerItem: Math.round(((Date.now() - session.started) / 1000 / session.reviewed) * 10) / 10,
      mode: 'learn',
    });
    setSession({ reviewed: 0, correct: 0, started: Date.now() });
  };

  const addCard = async () => {
    if (!form.word.trim() || !form.definition.trim()) return;
    await db.vocab.add({
      id: newId('vc'),
      word: form.word.trim(),
      definition: form.definition.trim(),
      example: form.example.trim() || undefined,
      ease: DEFAULT_EASE,
      intervalDays: 0,
      reps: 0,
      dueOn: today,
      custom: true,
    });
    setForm({ word: '', definition: '', example: '' });
    setAdding(false);
  };

  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
      <Card title={`Due today: ${due.length}`}>
        {!cards ? (
          <p role="status" className="text-muted">
            Loading…
          </p>
        ) : !card ? (
          <EmptyState title="All caught up.">Come back tomorrow, or run a timed set.</EmptyState>
        ) : (
          <div className="text-center">
            <p className="text-3xl font-semibold text-ink">{card.word}</p>
            {card.custom && <Badge>Your card</Badge>}
            {revealed ? (
              <>
                <p className="mx-auto mt-4 max-w-md text-lg text-ink">{card.definition}</p>
                {card.example && <p className="mt-2 text-sm italic text-muted">{card.example}</p>}
                <div
                  className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-4"
                  role="group"
                  aria-label="How well did you know it?"
                >
                  <Button variant="danger" onClick={() => grade('again')}>
                    Missed
                  </Button>
                  <Button onClick={() => grade('hard')}>Hard</Button>
                  <Button onClick={() => grade('good')}>Good</Button>
                  <Button variant="primary" onClick={() => grade('easy')}>
                    Easy
                  </Button>
                </div>
              </>
            ) : (
              <Button variant="primary" className="mt-6" onClick={() => setRevealed(true)} autoFocus>
                Show definition
              </Button>
            )}
          </div>
        )}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3 text-sm text-muted">
          <span>
            This session: {session.correct}/{session.reviewed}
          </span>
          <Button size="sm" onClick={saveSession} disabled={!session.reviewed}>
            Save session result
          </Button>
        </div>
      </Card>
      <Card
        title="Your deck"
        actions={
          <Button size="sm" onClick={() => setAdding((a) => !a)}>
            {adding ? 'Close' : 'Add card'}
          </Button>
        }
      >
        <p className="text-sm text-muted">
          {cards?.length ?? 0} cards · {(cards ?? []).filter((c) => c.reps > 0).length} learned. Aim for 20
          new words a day in weeks 8–10.
        </p>
        {adding && (
          <div className="mt-3 space-y-2">
            <TextInput
              label="Word"
              value={form.word}
              onChange={(e) => setForm({ ...form, word: e.target.value })}
            />
            <TextArea
              label="Definition"
              value={form.definition}
              onChange={(e) => setForm({ ...form, definition: e.target.value })}
            />
            <TextInput
              label="Example (optional)"
              value={form.example}
              onChange={(e) => setForm({ ...form, example: e.target.value })}
            />
            <Button variant="primary" onClick={addCard}>
              Save card
            </Button>
          </div>
        )}
      </Card>
    </div>
  );
}
