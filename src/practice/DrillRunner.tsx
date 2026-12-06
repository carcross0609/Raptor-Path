import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { db } from '../db';
import { newId } from '../lib/id';
import { todayISO } from '../lib/dates';
import { itemSeed } from '../lib/rng';
import { Button, Card, cx } from '../components/ui';
import type { DrillKind } from '../types';

export type Mode = 'learn' | 'drill' | 'sprint';

export interface RenderItem {
  key: string;
  prompt: ReactNode;
  choices: ReactNode[];
  choiceLabels?: string[]; // accessible names when choices are visual
  answerIndex: number;
  explanation?: ReactNode;
  onAnswered?: (correct: boolean) => void | Promise<void>;
  choiceLayout?: 'list' | 'grid';
}

interface Answer {
  item: RenderItem;
  picked: number;
  seconds: number;
}

export const SPRINT_SECONDS = 300;
const LETTERS = ['A', 'B', 'C', 'D', 'E'];

export function DrillRunner({
  drill,
  mode,
  count,
  seed,
  makeItem,
  onFinish,
}: {
  drill: DrillKind;
  mode: Mode;
  count: number;
  seed: number;
  makeItem: (seed: number, index: number) => RenderItem;
  onFinish: () => void;
}) {
  const [index, setIndex] = useState(0);
  const [item, setItem] = useState<RenderItem>(() => makeItem(itemSeed(seed, 0), 0));
  const [picked, setPicked] = useState<number | null>(null);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [done, setDone] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const startRef = useRef(Date.now());
  const itemStartRef = useRef(Date.now());
  const savedRef = useRef(false);
  const total = mode === 'sprint' ? Infinity : count;

  useEffect(() => {
    if (done) return;
    const t = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(t);
  }, [done]);

  const elapsed = Math.floor((now - startRef.current) / 1000);
  const remaining = SPRINT_SECONDS - elapsed;

  const finish = useCallback(
    async (all: Answer[]) => {
      setDone(true);
      if (savedRef.current || all.length === 0) return;
      savedRef.current = true;
      const correct = all.filter((a) => a.picked === a.item.answerIndex).length;
      const secs = all.reduce((s, a) => s + a.seconds, 0) / all.length;
      await db.practice.add({
        id: newId('pr'),
        date: todayISO(),
        drill,
        attempted: all.length,
        correct,
        avgSecondsPerItem: Math.round(secs * 10) / 10,
        mode,
        seed,
      });
    },
    [drill, mode, seed],
  );

  useEffect(() => {
    if (mode === 'sprint' && remaining <= 0 && !done) void finish(answers);
  }, [mode, remaining, done, answers, finish]);

  const next = (all: Answer[]) => {
    const i = index + 1;
    if (i >= total) {
      void finish(all);
      return;
    }
    setIndex(i);
    setItem(makeItem(itemSeed(seed, i), i));
    setPicked(null);
    itemStartRef.current = Date.now();
  };

  const choose = (choice: number) => {
    if (picked !== null || done) return;
    const seconds = (Date.now() - itemStartRef.current) / 1000;
    const all = [...answers, { item, picked: choice, seconds }];
    setAnswers(all);
    void item.onAnswered?.(choice === item.answerIndex);
    if (mode === 'learn') setPicked(choice);
    else next(all);
  };

  // Keyboard: 1–5 or A–E picks a choice; Enter moves on in Learn mode.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (done || e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const k = e.key.toUpperCase();
      const n = /^[1-5]$/.test(k) ? Number(k) - 1 : LETTERS.indexOf(k);
      if (n >= 0 && n < item.choices.length && picked === null) {
        e.preventDefault();
        choose(n);
      } else if (e.key === 'Enter' && picked !== null && mode === 'learn') {
        e.preventDefault();
        next(answers);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  if (done) return <Summary answers={answers} mode={mode} onFinish={onFinish} />;

  const correctSoFar = answers.filter((a) => a.picked === a.item.answerIndex).length;
  return (
    <Card>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-sm">
        <span className="font-medium text-ink" aria-live="polite">
          Item {index + 1}
          {mode !== 'sprint' && ` of ${count}`} · {correctSoFar}/{answers.length} correct
        </span>
        <span
          className={cx('font-mono', mode === 'sprint' && remaining < 30 ? 'text-danger' : 'text-muted')}
          role="timer"
          aria-label="Timer"
        >
          {mode === 'sprint'
            ? `${Math.floor(Math.max(0, remaining) / 60)}:${String(Math.max(0, remaining) % 60).padStart(2, '0')} left`
            : `${elapsed}s`}
        </span>
      </div>
      <div className="mb-4 text-ink">{item.prompt}</div>
      <div
        role="group"
        aria-label="Answer choices"
        className={cx(
          'gap-2',
          item.choiceLayout === 'grid' ? 'grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5' : 'flex flex-col',
        )}
      >
        {item.choices.map((c, i) => {
          const isAnswer = i === item.answerIndex;
          const state = picked === null ? 'idle' : isAnswer ? 'right' : picked === i ? 'wrong' : 'idle';
          return (
            <button
              key={i}
              type="button"
              onClick={() => choose(i)}
              disabled={picked !== null}
              aria-label={item.choiceLabels ? `${LETTERS[i]}: ${item.choiceLabels[i]}` : undefined}
              className={cx(
                'flex items-center gap-3 rounded-lg border p-3 text-left text-sm text-ink transition-colors',
                state === 'idle' && 'border-line bg-panel2 hover:border-accent',
                state === 'right' && 'border-2 border-ok bg-ok/15',
                state === 'wrong' && 'border-2 border-danger bg-danger/15',
                item.choiceLayout === 'grid' && 'flex-col justify-center',
              )}
            >
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-line font-mono text-xs text-muted">
                {LETTERS[i]}
              </span>
              <span className="min-w-0">{c}</span>
              {state === 'right' && (
                <span className="ml-auto font-bold text-ok">
                  ✓<span className="sr-only"> correct answer</span>
                </span>
              )}
              {state === 'wrong' && (
                <span className="ml-auto font-bold text-danger">
                  ✗<span className="sr-only"> your answer</span>
                </span>
              )}
            </button>
          );
        })}
      </div>
      {picked !== null && mode === 'learn' && (
        <div className="mt-4 rounded-lg border border-line bg-panel2 p-3" aria-live="polite">
          <p className={cx('font-semibold', picked === item.answerIndex ? 'text-ok' : 'text-danger')}>
            {picked === item.answerIndex
              ? 'Correct.'
              : `Not quite. The answer is ${LETTERS[item.answerIndex]}.`}
          </p>
          {item.explanation && <div className="mt-2 text-sm text-ink">{item.explanation}</div>}
          <Button variant="primary" className="mt-3" onClick={() => next(answers)} autoFocus>
            {index + 1 >= total ? 'Finish' : 'Next (Enter)'}
          </Button>
        </div>
      )}
      <div className="mt-4 flex justify-between text-xs text-muted">
        <span>Keys: 1–5 or A–E to answer.</span>
        <button type="button" className="underline" onClick={() => void finish(answers)}>
          End set now
        </button>
      </div>
    </Card>
  );
}

function Summary({ answers, mode, onFinish }: { answers: Answer[]; mode: Mode; onFinish: () => void }) {
  const correct = answers.filter((a) => a.picked === a.item.answerIndex).length;
  const avg = answers.length ? answers.reduce((s, a) => s + a.seconds, 0) / answers.length : 0;
  const missed = answers.filter((a) => a.picked !== a.item.answerIndex);
  return (
    <Card title="Set complete">
      <div data-testid="drill-summary" className="grid grid-cols-3 gap-3 text-center">
        <div>
          <p className="font-mono text-3xl font-bold text-ink">
            {answers.length ? Math.round((correct / answers.length) * 100) : 0}%
          </p>
          <p className="text-xs text-muted">Accuracy</p>
        </div>
        <div>
          <p className="font-mono text-3xl font-bold text-ink">
            {correct}/{answers.length}
          </p>
          <p className="text-xs text-muted">Correct</p>
        </div>
        <div>
          <p className="font-mono text-3xl font-bold text-ink">{avg.toFixed(1)}s</p>
          <p className="text-xs text-muted">Per item</p>
        </div>
      </div>
      <p className="mt-3 text-sm text-ok" role="status">
        {answers.length ? 'Result saved.' : 'No answers, so nothing was saved.'}
      </p>
      {mode !== 'learn' && missed.length > 0 && (
        <div className="mt-4">
          <h3 className="text-sm font-semibold text-ink">Review your misses</h3>
          <ul className="mt-2 space-y-3">
            {missed.slice(0, 10).map((a) => (
              <li key={a.item.key} className="rounded-lg border border-line bg-panel2 p-3 text-sm">
                <div className="text-ink">{a.item.prompt}</div>
                <p className="mt-2 text-ok">
                  Answer: {LETTERS[a.item.answerIndex]}{' '}
                  {a.item.choiceLabels ? `(${a.item.choiceLabels[a.item.answerIndex]})` : ''}
                </p>
                {a.item.explanation && <div className="mt-1 text-ink">{a.item.explanation}</div>}
              </li>
            ))}
          </ul>
        </div>
      )}
      <Button variant="primary" className="mt-4" onClick={onFinish}>
        Done
      </Button>
    </Card>
  );
}
