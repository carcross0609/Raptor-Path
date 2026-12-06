import { db as defaultDb, TABLES, type RaptorDb, type TableName } from '../db';

export const BACKUP_APP = 'raptor-path';
export const BACKUP_VERSION = 1;

export interface Backup {
  app: typeof BACKUP_APP;
  version: number;
  exportedAt: string;
  tables: Record<TableName, unknown[]>;
}

export async function exportAll(database: RaptorDb = defaultDb): Promise<Backup> {
  const tables = {} as Record<TableName, unknown[]>;
  for (const name of TABLES) tables[name] = await database.table(name).toArray();
  return { app: BACKUP_APP, version: BACKUP_VERSION, exportedAt: new Date().toISOString(), tables };
}

export function validateBackup(data: unknown): Backup {
  if (!data || typeof data !== 'object') throw new Error('Not a backup file.');
  const b = data as Partial<Backup>;
  if (b.app !== BACKUP_APP) throw new Error('This file is not a Raptor Path backup.');
  if (typeof b.version !== 'number' || b.version > BACKUP_VERSION)
    throw new Error('Unsupported backup version.');
  if (!b.tables || typeof b.tables !== 'object') throw new Error('Backup has no tables.');
  for (const [name, rows] of Object.entries(b.tables)) {
    if (!(TABLES as readonly string[]).includes(name)) throw new Error(`Unknown table: ${name}`);
    if (!Array.isArray(rows)) throw new Error(`Table ${name} is not a list.`);
  }
  return b as Backup;
}

/** Clear every table. */
export async function resetAll(database: RaptorDb = defaultDb): Promise<void> {
  await database.transaction(
    'rw',
    TABLES.map((t) => database.table(t)),
    async () => {
      for (const name of TABLES) await database.table(name).clear();
    },
  );
}

/** Replace all data with the backup's contents. */
export async function importAll(data: unknown, database: RaptorDb = defaultDb): Promise<void> {
  const backup = validateBackup(data);
  await database.transaction(
    'rw',
    TABLES.map((t) => database.table(t)),
    async () => {
      for (const name of TABLES) {
        await database.table(name).clear();
        const rows = backup.tables[name] ?? [];
        if (rows.length) await database.table(name).bulkPut(rows);
      }
    },
  );
}

export function downloadJson(filename: string, data: unknown): void {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  downloadBlob(filename, blob);
}

export function downloadBlob(filename: string, blob: Blob): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function toCsv(rows: Record<string, unknown>[], columns: string[]): string {
  const esc = (v: unknown) => {
    const s = v === undefined || v === null ? '' : String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return [columns.join(','), ...rows.map((r) => columns.map((c) => esc(r[c])).join(','))].join('\n');
}
