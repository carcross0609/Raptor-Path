import { useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { useSearchParams } from 'react-router-dom';
import { db } from '../db';
import { addMonthsISO, formatDate } from '../lib/dates';
import { newId } from '../lib/id';
import { reverifyMonths } from '../content/facts';
import { COURSE_MODULES, MODULE_TITLE } from '../content/modules';
import { useToday } from '../hooks';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  PageHeader,
  Select,
  TextArea,
  TextInput,
  Toggle,
} from '../components/ui';
import { CONFIDENCE_LABEL, isStale } from '../components/SourceChip';
import type { Confidence, Fact } from '../types';

const toneFor = (c: Confidence) => (c === 'official' ? 'ok' : c === 'university' ? 'accent' : 'neutral');

export default function Facts() {
  const facts = useLiveQuery(() => db.facts.toArray(), []);
  const today = useToday();
  const [params, setParams] = useSearchParams();
  const staleOnly = params.get('stale') === '1';
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState('');
  const [adding, setAdding] = useState(false);

  const staleCount = facts?.filter((f) => isStale(f, today)).length ?? 0;
  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (facts ?? [])
      .filter((f) => !staleOnly || isStale(f, today))
      .filter(
        (f) =>
          !q ||
          `${f.statement} ${f.sourceTitle} ${MODULE_TITLE[f.module] ?? f.module}`.toLowerCase().includes(q),
      )
      .sort((a, b) => a.module.localeCompare(b.module) || a.id.localeCompare(b.id));
  }, [facts, query, staleOnly, today]);

  const markVerified = (f: Fact) =>
    db.facts.update(f.id, { verifiedOn: today, reverifyBy: addMonthsISO(today, reverifyMonths(f)) });

  const saveEdit = async (f: Fact) => {
    if (draft.trim()) await db.facts.update(f.id, { statement: draft.trim() });
    setEditing(null);
  };

  return (
    <>
      <PageHeader
        title="Facts library"
        subtitle="Every fact carries its source and a re-verify date. Air Force rules change often."
        actions={
          <Button variant="primary" onClick={() => setAdding((a) => !a)}>
            {adding ? 'Close' : 'Add fact'}
          </Button>
        }
      />
      {adding && <AddFact today={today} onDone={() => setAdding(false)} />}

      <Card className="mb-4">
        <div className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
          <TextInput
            label="Search facts"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="e.g. PCSM, deadline, Det 805"
          />
          <Toggle
            label={`Stale only (${staleCount})`}
            checked={staleOnly}
            onChange={(v) => setParams(v ? { stale: '1' } : {})}
          />
        </div>
      </Card>

      {!facts ? (
        <p role="status" className="text-muted">
          Loading…
        </p>
      ) : rows.length === 0 ? (
        <EmptyState
          title={
            staleOnly
              ? 'No stale facts. Everything is within its re-verify date.'
              : 'No facts match your search.'
          }
        />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-line bg-panel">
          <table className="w-full min-w-[760px] text-left text-sm">
            <caption className="sr-only">Facts with sources and verification dates</caption>
            <thead className="border-b border-line text-xs uppercase tracking-wide text-muted">
              <tr>
                <th scope="col" className="px-3 py-2">
                  Statement
                </th>
                <th scope="col" className="px-3 py-2">
                  Module
                </th>
                <th scope="col" className="px-3 py-2">
                  Confidence
                </th>
                <th scope="col" className="px-3 py-2">
                  Verified
                </th>
                <th scope="col" className="px-3 py-2">
                  Re-verify by
                </th>
                <th scope="col" className="px-3 py-2">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((f) => {
                const stale = isStale(f, today);
                return (
                  <tr key={f.id} className="border-b border-line/60 align-top">
                    <td className="px-3 py-2 text-ink">
                      {editing === f.id ? (
                        <div className="flex flex-col gap-2">
                          <TextArea
                            label="Statement"
                            value={draft}
                            onChange={(e) => setDraft(e.target.value)}
                          />
                          <div className="flex gap-2">
                            <Button size="sm" variant="primary" onClick={() => saveEdit(f)}>
                              Save
                            </Button>
                            <Button size="sm" onClick={() => setEditing(null)}>
                              Cancel
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <>
                          <p>{f.statement}</p>
                          {f.caveat && <p className="mt-1 text-xs text-warn">Caveat: {f.caveat}</p>}
                          <a
                            href={f.sourceUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="mt-1 inline-block text-xs text-accent underline"
                          >
                            {f.sourceTitle}
                          </a>
                        </>
                      )}
                    </td>
                    <td className="px-3 py-2 text-muted">{MODULE_TITLE[f.module] ?? f.module}</td>
                    <td className="px-3 py-2">
                      <Badge tone={toneFor(f.confidence)}>{CONFIDENCE_LABEL[f.confidence]}</Badge>
                    </td>
                    <td className="whitespace-nowrap px-3 py-2 text-muted">{formatDate(f.verifiedOn)}</td>
                    <td className="whitespace-nowrap px-3 py-2">
                      <span className={stale ? 'font-medium text-warn' : 'text-muted'}>
                        {formatDate(f.reverifyBy)}
                      </span>
                      {stale && (
                        <span className="ml-1">
                          <Badge tone="warn">Stale</Badge>
                        </span>
                      )}
                    </td>
                    <td className="px-3 py-2">
                      <div className="flex flex-col gap-1">
                        <Button
                          size="sm"
                          onClick={() => markVerified(f)}
                          aria-label={`Mark re-verified today: ${f.statement.slice(0, 40)}`}
                        >
                          Re-verified today
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => {
                            setEditing(f.id);
                            setDraft(f.statement);
                          }}
                          aria-label={`Edit statement: ${f.statement.slice(0, 40)}`}
                        >
                          Edit
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

function AddFact({ today, onDone }: { today: string; onDone: () => void }) {
  const [f, setF] = useState({
    statement: '',
    module: 'start',
    sourceTitle: '',
    sourceUrl: '',
    confidence: 'official' as Confidence,
    months: '12',
    caveat: '',
  });
  const [error, setError] = useState('');
  const save = async () => {
    if (!f.statement.trim() || !f.sourceTitle.trim() || !/^https?:\/\//.test(f.sourceUrl)) {
      setError('A statement, source title and a source URL starting with http(s):// are required.');
      return;
    }
    await db.facts.add({
      id: newId('fact'),
      module: f.module,
      statement: f.statement.trim(),
      sourceTitle: f.sourceTitle.trim(),
      sourceUrl: f.sourceUrl.trim(),
      confidence: f.confidence,
      verifiedOn: today,
      reverifyBy: addMonthsISO(today, Number(f.months)),
      caveat: f.caveat.trim() || undefined,
    });
    onDone();
  };
  return (
    <Card title="New fact" className="mb-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <TextArea
          label="Statement"
          className="sm:col-span-2"
          value={f.statement}
          onChange={(e) => setF({ ...f, statement: e.target.value })}
        />
        <Select
          label="Module"
          value={f.module}
          onChange={(e) => setF({ ...f, module: e.target.value })}
          options={COURSE_MODULES.map((m) => ({ value: m.id, label: m.title }))}
        />
        <Select
          label="Confidence"
          value={f.confidence}
          onChange={(e) => setF({ ...f, confidence: e.target.value as Confidence })}
          options={[
            { value: 'official', label: 'Official' },
            { value: 'university', label: 'University' },
            { value: 'secondary', label: 'Secondary' },
          ]}
        />
        <TextInput
          label="Source title"
          value={f.sourceTitle}
          onChange={(e) => setF({ ...f, sourceTitle: e.target.value })}
        />
        <TextInput
          label="Source URL"
          type="url"
          value={f.sourceUrl}
          onChange={(e) => setF({ ...f, sourceUrl: e.target.value })}
        />
        <Select
          label="Re-verify after"
          value={f.months}
          onChange={(e) => setF({ ...f, months: e.target.value })}
          options={[
            { value: '6', label: '6 months (deadlines, scoring rules)' },
            { value: '12', label: '12 months (everything else)' },
          ]}
        />
        <TextInput
          label="Caveat (optional)"
          value={f.caveat}
          onChange={(e) => setF({ ...f, caveat: e.target.value })}
        />
      </div>
      {error && (
        <p role="alert" className="mt-2 text-sm text-danger">
          {error}
        </p>
      )}
      <div className="mt-3 flex gap-2">
        <Button variant="primary" onClick={save}>
          Save fact
        </Button>
        <Button onClick={onDone}>Cancel</Button>
      </div>
    </Card>
  );
}
