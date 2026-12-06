import type { Table } from 'dexie';
import { db as defaultDb, type RaptorDb } from '../db';
import { SEED_FACTS } from '../content/facts';
import { SEED_MILESTONES } from '../content/milestones';
import { SEED_READING } from '../content/reading';
import { SEED_MEDICAL } from '../content/medical';
import { seedVocabCards } from '../content/vocab';
import { todayISO } from './dates';

/** Add only rows whose ids are missing. Never overwrites user edits, never duplicates. */
async function addMissing<T extends { id: string }>(table: Table<T, string>, rows: T[]): Promise<number> {
  const existing = new Set((await table.toCollection().primaryKeys()) as string[]);
  const missing = rows.filter((r) => !existing.has(r.id));
  if (missing.length) await table.bulkAdd(missing);
  return missing.length;
}

export async function seedIfNeeded(
  database: RaptorDb = defaultDb,
  today: string = todayISO(),
): Promise<number> {
  return database.transaction(
    'rw',
    [database.milestones, database.facts, database.reading, database.medical, database.vocab, database.kv],
    async () => {
      let added = 0;
      added += await addMissing(database.milestones, SEED_MILESTONES);
      added += await addMissing(database.facts, SEED_FACTS);
      added += await addMissing(database.reading, SEED_READING);
      added += await addMissing(database.medical, SEED_MEDICAL);
      added += await addMissing(database.vocab, seedVocabCards(today));
      if (!(await database.kv.get('seededAt'))) await database.kv.put({ key: 'seededAt', value: today });
      return added;
    },
  );
}
