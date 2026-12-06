import { createRng } from '../lib/rng';
import { generateMathItem, MATH_TEMPLATES } from '../practice/math';
import { generateTable, generateTableItem, lookup } from '../practice/tableReading';
import {
  attitudeKey,
  generateInstrumentItem,
  noseVector,
  sameAttitude,
  silhouette,
  silhouetteSignature,
} from '../practice/instrument';
import {
  contactCount,
  generateBlockItem,
  generateStack,
  isoFaces,
  type Block,
} from '../practice/blockCounting';
import { generateOrientationItem, relativeSector } from '../practice/orientation';
import { aviationItem } from '../practice/quiz';
import { AVIATION_BANK } from '../content/aviation';
import { VOCAB_PAIRS } from '../content/vocab';

const SEEDS = Array.from({ length: 400 }, (_, i) => i * 7919 + 13);

describe('math generator', () => {
  it('every item has 4–5 unique choices and exactly one correct answer', () => {
    for (const seed of SEEDS) {
      const item = generateMathItem(seed);
      expect(item.choices.length).toBeGreaterThanOrEqual(4);
      expect(item.choices.length).toBeLessThanOrEqual(5);
      expect(new Set(item.choices).size).toBe(item.choices.length);
      expect(item.answerIndex).toBeGreaterThanOrEqual(0);
      expect(item.choices.filter((c) => c === item.choices[item.answerIndex])).toHaveLength(1);
      expect(item.steps.length).toBeGreaterThan(0);
    }
  });

  it('every template is reachable and valid', () => {
    for (const t of MATH_TEMPLATES) {
      for (let s = 0; s < 50; s++) {
        const item = t(createRng(s));
        expect(new Set(item.choices).size).toBe(item.choices.length);
        expect(item.answerIndex).toBeGreaterThanOrEqual(0);
      }
    }
  });

  it('replays the same set from the same seed', () => {
    expect(generateMathItem(42)).toEqual(generateMathItem(42));
  });
});

describe('table reading', () => {
  it('the correct choice matches the grid value', () => {
    for (const seed of SEEDS.slice(0, 50)) {
      const grid = generateTable(seed);
      grid.values.flat().forEach((v) => expect(v).toBeGreaterThanOrEqual(10));
      grid.values.flat().forEach((v) => expect(v).toBeLessThanOrEqual(99));
      const rng = createRng(seed);
      for (let i = 0; i < 10; i++) {
        const item = generateTableItem(grid, rng);
        expect(Number(item.choices[item.answerIndex])).toBe(lookup(grid, item.x, item.y));
        expect(item.choices).toHaveLength(5);
        expect(new Set(item.choices).size).toBe(5);
      }
    }
  });
});

describe('instrument comprehension', () => {
  it('the correct silhouette is drawn from the generated attitude', () => {
    for (const seed of SEEDS) {
      const item = generateInstrumentItem(seed);
      const correct = item.options[item.answerIndex];
      expect(sameAttitude(correct, item.attitude)).toBe(true);
      expect(silhouetteSignature(correct)).toBe(silhouetteSignature(item.attitude));
      // exactly one option matches, and every distractor looks different
      expect(item.options.filter((o) => sameAttitude(o, item.attitude))).toHaveLength(1);
      expect(new Set(item.options.map(attitudeKey)).size).toBe(item.options.length);
      expect(new Set(item.options.map(silhouetteSignature)).size).toBe(item.options.length);
    }
  });

  it('the model nose points along heading and pitch', () => {
    const east = noseVector({ bank: 0, pitch: 0, heading: 90 });
    expect(east[0]).toBeCloseTo(1);
    const climbNorth = noseVector({ bank: 30, pitch: 20, heading: 0 });
    expect(climbNorth[1]).toBeGreaterThan(0);
    expect(climbNorth[2]).toBeGreaterThan(0);
  });

  it('right bank lowers the right wing tip on screen', () => {
    const parts = silhouette({ bank: 45, pitch: 0, heading: 0 });
    const wing = parts.find((p) => p.role === 'wing')!;
    const tipY = (i: number) => wing.points[i][1];
    // points 1-2 are the right tip, 5-6 the left tip; SVG y grows downward
    expect(tipY(1)).toBeGreaterThan(tipY(6));
  });
});

/** Brute force: voxelize and check every face-neighbor cell. */
function bruteContacts(blocks: Block[], id: number): number {
  const owner = new Map<string, number>();
  for (const b of blocks)
    for (let x = b.x0; x < b.x1; x++)
      for (let y = b.y0; y < b.y1; y++) for (let z = b.z0; z < b.z1; z++) owner.set(`${x},${y},${z}`, b.id);
  const me = blocks.find((b) => b.id === id)!;
  const found = new Set<number>();
  for (let x = me.x0; x < me.x1; x++)
    for (let y = me.y0; y < me.y1; y++)
      for (let z = me.z0; z < me.z1; z++)
        for (const [dx, dy, dz] of [
          [1, 0, 0],
          [-1, 0, 0],
          [0, 1, 0],
          [0, -1, 0],
          [0, 0, 1],
          [0, 0, -1],
        ]) {
          const o = owner.get(`${x + dx},${y + dy},${z + dz}`);
          if (o !== undefined && o !== id) found.add(o);
        }
  return found.size;
}

describe('block counting', () => {
  it('contact counts match a brute-force geometry check', () => {
    for (const seed of SEEDS.slice(0, 150)) {
      const blocks = generateStack(createRng(seed));
      for (const b of blocks) expect(contactCount(blocks, b.id)).toBe(bruteContacts(blocks, b.id));
    }
  });

  it('every block is supported and blocks never overlap', () => {
    for (const seed of SEEDS.slice(0, 100)) {
      const blocks = generateStack(createRng(seed));
      const cells = new Set<string>();
      for (const b of blocks)
        for (let x = b.x0; x < b.x1; x++)
          for (let y = b.y0; y < b.y1; y++)
            for (let z = b.z0; z < b.z1; z++) {
              const k = `${x},${y},${z}`;
              expect(cells.has(k)).toBe(false);
              cells.add(k);
            }
      for (const b of blocks) {
        if (b.z0 === 0) continue;
        let supported = false;
        for (let x = b.x0; x < b.x1; x++)
          for (let y = b.y0; y < b.y1; y++) if (cells.has(`${x},${y},${b.z0 - 1}`)) supported = true;
        expect(supported).toBe(true);
      }
    }
  });

  it('the answer choice equals the computed contact count', () => {
    for (const seed of SEEDS.slice(0, 100)) {
      const item = generateBlockItem(seed);
      const ask = item.labeled.find((l) => l.label === item.askLabel)!;
      expect(Number(item.choices[item.answerIndex])).toBe(bruteContacts(item.blocks, ask.blockId));
      expect(new Set(item.choices).size).toBe(item.choices.length);
      expect(isoFaces(item.blocks).length).toBeGreaterThan(0);
    }
  });
});

describe('orientation and question banks', () => {
  it('relative sector math', () => {
    expect(relativeSector(90, 90)).toBe('Ahead');
    expect(relativeSector(90, 180)).toBe('Right');
    expect(relativeSector(90, 0)).toBe('Left');
    expect(relativeSector(350, 170)).toBe('Behind');
  });

  it('orientation items have one correct choice', () => {
    for (const seed of SEEDS.slice(0, 100)) {
      const item = generateOrientationItem(seed);
      expect(item.choices[item.answerIndex]).toBe(relativeSector(item.heading, item.landmarkBearing));
      expect(new Set(item.choices).size).toBe(5);
    }
  });

  it('has at least 150 aviation questions and 300 vocab words, all unique', () => {
    expect(AVIATION_BANK.length).toBeGreaterThanOrEqual(150);
    expect(new Set(AVIATION_BANK.map((q) => q.question)).size).toBe(AVIATION_BANK.length);
    AVIATION_BANK.forEach((q) => expect(new Set([q.answer, ...q.wrong]).size).toBe(4));
    expect(VOCAB_PAIRS.length).toBeGreaterThanOrEqual(300);
    expect(new Set(VOCAB_PAIRS.map((v) => v.word)).size).toBe(VOCAB_PAIRS.length);
    const item = aviationItem(7);
    expect(item.choices[item.answerIndex]).toBe(AVIATION_BANK.find((q) => q.id === item.id)!.answer);
  });
});
