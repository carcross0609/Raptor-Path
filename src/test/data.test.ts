import { RaptorDb, TABLES } from '../db';
import { seedIfNeeded } from '../lib/seed';
import { exportAll, importAll, resetAll } from '../lib/backup';
import { reviewCard } from '../lib/srs';
import { SEED_FACTS } from '../content/facts';
import { SEED_MILESTONES } from '../content/milestones';
import { VOCAB_PAIRS } from '../content/vocab';
import type { VocabCard } from '../types';

let n = 0;
const freshDb = () => new RaptorDb(`test-${Date.now()}-${n++}`);

describe('seeding', () => {
  it('is idempotent and never duplicates seeds', async () => {
    const db = freshDb();
    const first = await seedIfNeeded(db, '2026-12-05');
    expect(first).toBeGreaterThan(0);
    const second = await seedIfNeeded(db, '2026-12-05');
    expect(second).toBe(0);
    expect(await db.milestones.count()).toBe(SEED_MILESTONES.length);
    expect(await db.facts.count()).toBe(SEED_FACTS.length);
    expect(await db.vocab.count()).toBe(VOCAB_PAIRS.length);
  });

  it('does not overwrite user edits on re-seed', async () => {
    const db = freshDb();
    await seedIfNeeded(db, '2026-12-05');
    await db.milestones.update('hs-hssp-apply', { done: true, notes: 'Submitted!' });
    await seedIfNeeded(db, '2026-12-06');
    const m = await db.milestones.get('hs-hssp-apply');
    expect(m?.done).toBe(true);
    expect(m?.notes).toBe('Submitted!');
  });

  it('every seeded fact has a source URL, verified date and re-verify date', () => {
    for (const f of SEED_FACTS) {
      expect(f.sourceUrl).toMatch(/^https:\/\//);
      expect(['2026-12-05', '2026-12-08']).toContain(f.verifiedOn);
      expect(['2027-06-05', '2027-12-05', '2027-12-08']).toContain(f.reverifyBy);
    }
  });

  it('milestone sources point at real facts', () => {
    const ids = new Set(SEED_FACTS.map((f) => f.id));
    for (const m of SEED_MILESTONES) for (const s of m.sourceIds ?? []) expect(ids.has(s)).toBe(true);
  });
});

describe('export → reset → import', () => {
  it('restores identical data', async () => {
    const db = freshDb();
    await seedIfNeeded(db, '2026-12-05');
    await db.flights.add({
      id: 'f1',
      date: '2026-12-01',
      aircraft: 'C172S N12345',
      role: 'dual',
      totalHours: 1.3,
      instructorName: 'CFI',
    });
    await db.kv.put({ key: 'settings', value: { name: 'Carson', fifthYear: true } });
    const before = await exportAll(db);

    await resetAll(db);
    for (const t of TABLES) expect(await db.table(t).count()).toBe(0);

    await importAll(JSON.parse(JSON.stringify(before)), db);
    const after = await exportAll(db);
    expect(after.tables).toEqual(before.tables);
  });

  it('rejects files that are not backups', async () => {
    await expect(importAll({ hello: 'world' }, freshDb())).rejects.toThrow();
  });
});

describe('spaced repetition', () => {
  const card: VocabCard = {
    id: 'c',
    word: 'w',
    definition: 'd',
    ease: 2.5,
    intervalDays: 0,
    reps: 0,
    dueOn: '2026-12-05',
  };

  it('correct answers lengthen intervals', () => {
    const a = reviewCard(card, 'good', '2026-12-05');
    const b = reviewCard(a, 'good', a.dueOn);
    const c = reviewCard(b, 'good', b.dueOn);
    expect(a.intervalDays).toBe(1);
    expect(b.intervalDays).toBe(6);
    expect(c.intervalDays).toBeGreaterThan(b.intervalDays);
    expect(c.dueOn > b.dueOn).toBe(true);
  });

  it('misses reset the interval and repetition count', () => {
    let c = card;
    for (let i = 0; i < 4; i++) c = reviewCard(c, 'good', '2026-12-05');
    expect(c.intervalDays).toBeGreaterThan(6);
    const missed = reviewCard(c, 'again', '2026-12-20');
    expect(missed.intervalDays).toBe(1);
    expect(missed.reps).toBe(0);
    expect(missed.dueOn).toBe('2026-12-21');
    expect(missed.ease).toBeLessThan(c.ease);
  });
});
