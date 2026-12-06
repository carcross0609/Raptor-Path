import { createRng, type Rng } from '../lib/rng';
import { buildChoices } from './choices';

/** An axis-aligned block occupying [x0,x1) × [y0,y1) × [z0,z1) in unit cells. */
export interface Block {
  id: number;
  x0: number;
  y0: number;
  z0: number;
  x1: number;
  y1: number;
  z1: number;
}

export interface BlockItem {
  blocks: Block[];
  labeled: { label: number; blockId: number }[];
  askLabel: number;
  choices: string[];
  answerIndex: number;
  answer: number;
}

/** Split a length into segments of 2 or 3. */
function segments(rng: Rng, length: number): number[] {
  const out: number[] = [];
  let left = length;
  while (left > 0) {
    if (left <= 3) {
      out.push(left);
      break;
    }
    const s = left === 4 ? 2 : rng.pick([2, 3]);
    out.push(s);
    left -= s;
  }
  return out;
}

/**
 * A woodpile: each layer is fully tiled with 1-unit-thick blocks, alternating direction
 * per layer, so every block is supported. Some top-layer blocks are removed.
 */
export function generateStack(rng: Rng): Block[] {
  const W = rng.pick([4, 5]);
  const D = rng.pick([4, 5]);
  const H = rng.pick([2, 3]);
  const blocks: Block[] = [];
  let id = 0;
  const offset = rng.chance(0.5) ? 0 : 1;
  for (let z = 0; z < H; z++) {
    const alongX = (z + offset) % 2 === 0;
    const rows = alongX ? D : W;
    for (let row = 0; row < rows; row++) {
      let pos = 0;
      for (const len of segments(rng, alongX ? W : D)) {
        blocks.push(
          alongX
            ? { id: id++, x0: pos, x1: pos + len, y0: row, y1: row + 1, z0: z, z1: z + 1 }
            : { id: id++, x0: row, x1: row + 1, y0: pos, y1: pos + len, z0: z, z1: z + 1 },
        );
        pos += len;
      }
    }
  }
  const top = H - 1;
  const topBlocks = blocks.filter((b) => b.z0 === top);
  const remove = new Set(
    rng
      .shuffle(topBlocks)
      .slice(0, Math.floor(topBlocks.length * 0.45))
      .map((b) => b.id),
  );
  return blocks.filter((b) => !remove.has(b.id)).map((b, i) => ({ ...b, id: i }));
}

const overlap = (a0: number, a1: number, b0: number, b1: number) => Math.min(a1, b1) - Math.max(a0, b0);

/** Two blocks touch when they share part of a face (positive contact area). */
export function touches(a: Block, b: Block): boolean {
  if (a.id === b.id) return false;
  const ox = overlap(a.x0, a.x1, b.x0, b.x1);
  const oy = overlap(a.y0, a.y1, b.y0, b.y1);
  const oz = overlap(a.z0, a.z1, b.z0, b.z1);
  if (ox === 0 && oy > 0 && oz > 0) return true;
  if (oy === 0 && ox > 0 && oz > 0) return true;
  if (oz === 0 && ox > 0 && oy > 0) return true;
  return false;
}

export function contactCount(blocks: Block[], id: number): number {
  const a = blocks.find((b) => b.id === id);
  if (!a) throw new Error(`No block ${id}`);
  return blocks.filter((b) => touches(a, b)).length;
}

/* ---------------- Isometric rendering geometry ---------------- */

export interface Face {
  blockId: number;
  kind: 'top' | 'left' | 'right';
  points: [number, number][];
  edges: [[number, number], [number, number]][]; // block-boundary edges to stroke
  order: number;
}

const COS30 = Math.cos(Math.PI / 6);
export function iso(x: number, y: number, z: number): [number, number] {
  return [(x - y) * COS30, (x + y) * 0.5 - z];
}

/**
 * Voxelize blocks and emit visible faces (+z top, +x right, +y left) in painter's order.
 * Only edges on block boundaries are stroked so each block reads as one piece.
 */
export function isoFaces(blocks: Block[]): Face[] {
  const owner = new Map<string, number>();
  const key = (x: number, y: number, z: number) => `${x},${y},${z}`;
  for (const b of blocks)
    for (let x = b.x0; x < b.x1; x++)
      for (let y = b.y0; y < b.y1; y++) for (let z = b.z0; z < b.z1; z++) owner.set(key(x, y, z), b.id);
  const at = (x: number, y: number, z: number) => owner.get(key(x, y, z));
  const faces: Face[] = [];
  const voxels = [...owner.entries()].map(([k, id]) => {
    const [x, y, z] = k.split(',').map(Number);
    return { x, y, z, id };
  });
  voxels.sort((a, b) => a.x + a.y + a.z - (b.x + b.y + b.z) || a.z - b.z);
  for (const { x, y, z, id } of voxels) {
    const order = x + y + z;
    const diff = (nx: number, ny: number, nz: number) => at(nx, ny, nz) !== id;
    if (at(x, y, z + 1) === undefined) {
      const c = [iso(x, y, z + 1), iso(x + 1, y, z + 1), iso(x + 1, y + 1, z + 1), iso(x, y + 1, z + 1)];
      const edges: Face['edges'] = [];
      if (diff(x, y - 1, z)) edges.push([c[0], c[1]]);
      if (diff(x + 1, y, z)) edges.push([c[1], c[2]]);
      if (diff(x, y + 1, z)) edges.push([c[2], c[3]]);
      if (diff(x - 1, y, z)) edges.push([c[3], c[0]]);
      faces.push({ blockId: id, kind: 'top', points: c, edges, order });
    }
    if (at(x + 1, y, z) === undefined) {
      const c = [iso(x + 1, y, z + 1), iso(x + 1, y + 1, z + 1), iso(x + 1, y + 1, z), iso(x + 1, y, z)];
      const edges: Face['edges'] = [];
      if (diff(x, y, z + 1)) edges.push([c[0], c[1]]);
      if (diff(x, y + 1, z)) edges.push([c[1], c[2]]);
      if (diff(x, y, z - 1)) edges.push([c[2], c[3]]);
      if (diff(x, y - 1, z)) edges.push([c[3], c[0]]);
      faces.push({ blockId: id, kind: 'right', points: c, edges, order });
    }
    if (at(x, y + 1, z) === undefined) {
      const c = [iso(x, y + 1, z + 1), iso(x + 1, y + 1, z + 1), iso(x + 1, y + 1, z), iso(x, y + 1, z)];
      const edges: Face['edges'] = [];
      if (diff(x, y, z + 1)) edges.push([c[0], c[1]]);
      if (diff(x + 1, y, z)) edges.push([c[1], c[2]]);
      if (diff(x, y, z - 1)) edges.push([c[2], c[3]]);
      if (diff(x - 1, y, z)) edges.push([c[3], c[0]]);
      faces.push({ blockId: id, kind: 'left', points: c, edges, order });
    }
  }
  return faces;
}

function pointInPolygon([px, py]: [number, number], poly: [number, number][]): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    if (yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

/** A label spot for each block: the center of a top face that nothing drawn later covers. */
export function labelPositions(
  blocks: Block[],
  faces: Face[] = isoFaces(blocks),
): Map<number, [number, number]> {
  const out = new Map<number, [number, number]>();
  faces.forEach((f, i) => {
    if (f.kind !== 'top' || out.has(f.blockId)) return;
    const cx = f.points.reduce((s, p) => s + p[0], 0) / 4;
    const cy = f.points.reduce((s, p) => s + p[1], 0) / 4;
    const covered = faces
      .slice(i + 1)
      .some((g) => g.blockId !== f.blockId && pointInPolygon([cx, cy], g.points));
    if (!covered) out.set(f.blockId, [cx, cy]);
  });
  return out;
}

export function generateBlockItem(seed: number): BlockItem {
  const rng = createRng(seed);
  for (;;) {
    const blocks = generateStack(rng);
    const spots = labelPositions(blocks);
    const visible = rng.shuffle([...spots.keys()]);
    if (visible.length < 3) continue;
    const labeledIds = visible.slice(0, Math.min(5, visible.length));
    const labeled = labeledIds.map((blockId, i) => ({ label: i + 1, blockId }));
    const ask = rng.pick(labeled);
    const answer = contactCount(blocks, ask.blockId);
    const { choices, answerIndex } = buildChoices(
      rng,
      answer,
      [answer + 1, answer - 1, answer + 2, answer - 2],
      String,
    );
    return { blocks, labeled, askLabel: ask.label, choices, answerIndex, answer };
  }
}
