import { createRng, type Rng } from '../lib/rng';
import { buildChoices } from './choices';

export const TABLE_RANGE = 15; // X and Y run from −15 to +15

export interface TableGrid {
  xs: number[]; // column headers, left to right
  ys: number[]; // row headers, top (+15) to bottom (−15)
  values: number[][]; // values[row][col], all 2-digit
}

export interface TableItem {
  x: number;
  y: number;
  choices: string[];
  answerIndex: number;
}

/** A smooth grid of 2-digit numbers, so neighboring cells look alike (that's the challenge). */
export function generateTable(seed: number): TableGrid {
  const rng = createRng(seed);
  const xs = Array.from({ length: TABLE_RANGE * 2 + 1 }, (_, i) => i - TABLE_RANGE);
  const ys = [...xs].reverse();
  const base = rng.int(12, 20);
  const values = ys.map((y) =>
    xs.map((x) => {
      const v = base + Math.round((x + TABLE_RANGE) * 1.15 + (y + TABLE_RANGE) * 1.1) + rng.int(0, 5);
      return Math.min(99, Math.max(10, v));
    }),
  );
  return { xs, ys, values };
}

export function lookup(grid: TableGrid, x: number, y: number): number {
  const col = grid.xs.indexOf(x);
  const row = grid.ys.indexOf(y);
  if (col < 0 || row < 0) throw new Error(`(${x}, ${y}) is outside the table`);
  return grid.values[row][col];
}

export function generateTableItem(grid: TableGrid, rng: Rng): TableItem {
  const x = rng.int(-TABLE_RANGE, TABLE_RANGE);
  const y = rng.int(-TABLE_RANGE, TABLE_RANGE);
  const correct = lookup(grid, x, y);
  const near: number[] = [];
  const tryCell = (cx: number, cy: number) => {
    if (Math.abs(cx) <= TABLE_RANGE && Math.abs(cy) <= TABLE_RANGE) near.push(lookup(grid, cx, cy));
  };
  // Common slips: reading the wrong row or column, or swapping X and Y.
  tryCell(y, x);
  tryCell(x + 1, y);
  tryCell(x - 1, y);
  tryCell(x, y + 1);
  tryCell(x, y - 1);
  tryCell(-x, y);
  const { choices, answerIndex } = buildChoices(rng, correct, rng.shuffle(near), (n) => String(n));
  return { x, y, choices, answerIndex };
}
