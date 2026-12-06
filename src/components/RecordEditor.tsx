import { useState, type ReactNode } from 'react';
import type { Table } from 'dexie';
import { newId } from '../lib/id';
import { formatClock, parseClock } from '../lib/calc';
import { todayISO } from '../lib/dates';
import { Button, Card, EmptyState, Field, Select, TextArea, TextInput } from './ui';

export type FieldDef = {
  key: string;
  label: string;
  required?: boolean;
  hint?: string;
  showIf?: (form: FormState) => boolean;
} & (
  | { type: 'text' | 'textarea' | 'date' }
  | { type: 'number'; min?: number; max?: number; step?: number }
  | { type: 'clock' }
  | { type: 'checkbox' }
  | { type: 'select'; options: { value: string; label: string }[]; numeric?: boolean }
);

export type FormState = Record<string, string | boolean>;

export interface Column<T> {
  label: string;
  render: (row: T) => ReactNode;
  className?: string;
}

function toForm<T extends object>(row: T, fields: FieldDef[]): FormState {
  const out: FormState = {};
  const rec = row as Record<string, unknown>;
  for (const f of fields) {
    const v = rec[f.key];
    if (f.type === 'checkbox') out[f.key] = Boolean(v);
    else if (f.type === 'clock') out[f.key] = typeof v === 'number' ? formatClock(v) : '';
    else out[f.key] = v === undefined || v === null ? '' : String(v);
  }
  return out;
}

function fromForm(form: FormState, fields: FieldDef[]): { value: Record<string, unknown>; error?: string } {
  const value: Record<string, unknown> = {};
  for (const f of fields) {
    if (f.showIf && !f.showIf(form)) {
      value[f.key] = undefined;
      continue;
    }
    const raw = form[f.key];
    if (f.type === 'checkbox') {
      value[f.key] = Boolean(raw);
      continue;
    }
    const s = String(raw ?? '').trim();
    if (!s) {
      if (f.required) return { value, error: `${f.label} is required.` };
      value[f.key] = undefined;
      continue;
    }
    if (f.type === 'number' || (f.type === 'select' && f.numeric)) {
      const n = Number(s);
      if (!Number.isFinite(n)) return { value, error: `${f.label} must be a number.` };
      if (f.type === 'number' && ((f.min !== undefined && n < f.min) || (f.max !== undefined && n > f.max)))
        return { value, error: `${f.label} must be between ${f.min ?? '−∞'} and ${f.max ?? '∞'}.` };
      value[f.key] = n;
    } else if (f.type === 'clock') {
      const secs = parseClock(s);
      if (secs === undefined) return { value, error: `${f.label} must look like 13:45.` };
      value[f.key] = secs;
    } else {
      value[f.key] = s;
    }
  }
  return { value };
}

/** Add / edit / delete records in one Dexie table, driven by field definitions. */
export function RecordEditor<T extends { id: string; date?: string }>({
  title,
  table,
  rows,
  fields,
  columns,
  defaults,
  idPrefix,
  addLabel = 'Add entry',
  emptyText,
}: {
  title: string;
  table: Table<T, string>;
  rows: T[] | undefined;
  fields: FieldDef[];
  columns: Column<T>[];
  defaults: () => Partial<T>;
  idPrefix: string;
  addLabel?: string;
  emptyText: string;
}) {
  const [form, setForm] = useState<FormState | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  const startAdd = () => {
    setEditingId(null);
    setError('');
    setForm(toForm({ date: todayISO(), ...defaults() } as T, fields));
  };
  const startEdit = (row: T) => {
    setEditingId(row.id);
    setError('');
    setForm(toForm(row, fields));
  };
  const cancel = () => {
    setForm(null);
    setEditingId(null);
  };
  const save = async () => {
    if (!form) return;
    const { value, error: err } = fromForm(form, fields);
    if (err) {
      setError(err);
      return;
    }
    const id = editingId ?? newId(idPrefix);
    await table.put({ ...value, id } as T);
    cancel();
  };

  const sorted = [...(rows ?? [])].sort((a, b) => (b.date ?? '').localeCompare(a.date ?? ''));

  return (
    <Card
      title={title}
      actions={
        !form && (
          <Button variant="primary" size="sm" onClick={startAdd}>
            {addLabel}
          </Button>
        )
      }
    >
      {form && (
        <form
          className="mb-4 rounded-lg border border-line bg-panel2 p-3"
          onSubmit={(e) => {
            e.preventDefault();
            void save();
          }}
          aria-label={editingId ? `Edit ${title}` : `New ${title}`}
        >
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {fields.map((f) => {
              if (f.showIf && !f.showIf(form)) return null;
              const val = form[f.key];
              const set = (v: string | boolean) => setForm({ ...form, [f.key]: v });
              const label = f.required ? `${f.label} *` : f.label;
              if (f.type === 'checkbox')
                return (
                  <Field key={f.key} label={f.label}>
                    {(id) => (
                      <label className="flex items-center gap-2 text-sm text-ink">
                        <input
                          id={id}
                          type="checkbox"
                          checked={Boolean(val)}
                          onChange={(e) => set(e.target.checked)}
                          className="h-5 w-5"
                        />
                        {f.hint ?? 'Yes'}
                      </label>
                    )}
                  </Field>
                );
              if (f.type === 'select')
                return (
                  <Select
                    key={f.key}
                    label={label}
                    value={String(val)}
                    onChange={(e) => set(e.target.value)}
                    options={f.options}
                  />
                );
              if (f.type === 'textarea')
                return (
                  <TextArea
                    key={f.key}
                    className="sm:col-span-2 lg:col-span-3"
                    label={label}
                    hint={f.hint}
                    value={String(val)}
                    onChange={(e) => set(e.target.value)}
                  />
                );
              return (
                <TextInput
                  key={f.key}
                  label={label}
                  hint={f.hint}
                  type={f.type === 'number' ? 'number' : f.type === 'date' ? 'date' : 'text'}
                  inputMode={f.type === 'number' ? 'decimal' : f.type === 'clock' ? 'numeric' : undefined}
                  placeholder={f.type === 'clock' ? 'mm:ss' : undefined}
                  step={f.type === 'number' ? (f.step ?? 'any') : undefined}
                  min={f.type === 'number' ? f.min : undefined}
                  max={f.type === 'number' ? f.max : undefined}
                  value={String(val)}
                  required={f.required}
                  onChange={(e) => set(e.target.value)}
                />
              );
            })}
          </div>
          {error && (
            <p role="alert" className="mt-2 text-sm text-danger">
              {error}
            </p>
          )}
          <div className="mt-3 flex gap-2">
            <Button type="submit" variant="primary">
              {editingId ? 'Save changes' : 'Save'}
            </Button>
            <Button onClick={cancel}>Cancel</Button>
          </div>
        </form>
      )}
      {sorted.length === 0 ? (
        <EmptyState title={emptyText} />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] text-left text-sm">
            <thead className="border-b border-line text-xs uppercase tracking-wide text-muted">
              <tr>
                {columns.map((c) => (
                  <th key={c.label} scope="col" className={`px-2 py-2 ${c.className ?? ''}`}>
                    {c.label}
                  </th>
                ))}
                <th scope="col" className="px-2 py-2">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((row) => (
                <tr key={row.id} className="border-b border-line/60">
                  {columns.map((c) => (
                    <td key={c.label} className={`px-2 py-2 text-ink ${c.className ?? ''}`}>
                      {c.render(row)}
                    </td>
                  ))}
                  <td className="whitespace-nowrap px-2 py-2 text-right">
                    {confirmDelete === row.id ? (
                      <>
                        <Button
                          size="sm"
                          variant="danger"
                          onClick={() => table.delete(row.id).then(() => setConfirmDelete(null))}
                        >
                          Confirm delete
                        </Button>{' '}
                        <Button size="sm" onClick={() => setConfirmDelete(null)}>
                          Keep
                        </Button>
                      </>
                    ) : (
                      <>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => startEdit(row)}
                          aria-label={`Edit entry from ${row.date ?? ''}`}
                        >
                          Edit
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setConfirmDelete(row.id)}
                          aria-label={`Delete entry from ${row.date ?? ''}`}
                        >
                          Delete
                        </Button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}
