import { createRng } from '../lib/rng';

/** Bank: + is right wing down. Pitch: + is nose up. Heading: degrees clockwise from north. */
export interface Attitude {
  bank: number;
  pitch: number;
  heading: number;
}

export interface InstrumentItem {
  attitude: Attitude;
  options: Attitude[];
  answerIndex: number;
}

const BANKS = [-45, -30, 0, 30, 45];
const PITCHES = [-20, 0, 20];
const HEADINGS = [0, 45, 90, 135, 180, 225, 270, 315];

export const attitudeKey = (a: Attitude) => `${a.bank}|${a.pitch}|${((a.heading % 360) + 360) % 360}`;

export function sameAttitude(a: Attitude, b: Attitude): boolean {
  return attitudeKey(a) === attitudeKey(b);
}

const norm = (h: number) => ((h % 360) + 360) % 360;

/** Distractors flip bank, pitch or heading: the mistakes people actually make. */
export function generateInstrumentItem(seed: number, count = 5): InstrumentItem {
  const rng = createRng(seed);
  const attitude: Attitude = { bank: rng.pick(BANKS), pitch: rng.pick(PITCHES), heading: rng.pick(HEADINGS) };
  const { bank, pitch, heading } = attitude;
  const flipBank = bank === 0 ? rng.pick([30, -30]) : -bank;
  const flipPitch = pitch === 0 ? rng.pick([20, -20]) : -pitch;
  const candidates: Attitude[] = rng.shuffle([
    { bank: flipBank, pitch, heading },
    { bank, pitch: flipPitch, heading },
    { bank, pitch, heading: norm(heading + 180) },
    { bank, pitch, heading: norm(heading + 90) },
    { bank, pitch, heading: norm(heading - 90) },
    { bank: flipBank, pitch: flipPitch, heading },
    { bank: flipBank, pitch, heading: norm(heading + 180) },
  ]);
  const seen = new Set([attitudeKey(attitude)]);
  const wrong: Attitude[] = [];
  for (const c of candidates) {
    if (wrong.length >= count - 1) break;
    const k = attitudeKey(c);
    if (!seen.has(k)) {
      seen.add(k);
      wrong.push(c);
    }
  }
  const options = rng.shuffle([attitude, ...wrong]);
  return { attitude, options, answerIndex: options.findIndex((o) => sameAttitude(o, attitude)) };
}

/* ---------------- 3D silhouette projection ---------------- */

type Vec3 = [number, number, number]; // world: x = east, y = up, z = north

const add = (a: Vec3, b: Vec3): Vec3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const scale = (a: Vec3, k: number): Vec3 => [a[0] * k, a[1] * k, a[2] * k];
const rad = (d: number) => (d * Math.PI) / 180;

/** Body axes (forward, right, up) in world coordinates for an attitude. */
export function bodyAxes({ bank, pitch, heading }: Attitude): { f: Vec3; r: Vec3; u: Vec3 } {
  const h = rad(heading);
  const p = rad(pitch);
  const b = rad(bank);
  const fh: Vec3 = [Math.sin(h), 0, Math.cos(h)];
  const rh: Vec3 = [Math.cos(h), 0, -Math.sin(h)];
  const up: Vec3 = [0, 1, 0];
  const f = add(scale(fh, Math.cos(p)), scale(up, Math.sin(p)));
  const u1 = add(scale(fh, -Math.sin(p)), scale(up, Math.cos(p)));
  const r = add(scale(rh, Math.cos(b)), scale(u1, -Math.sin(b)));
  const u = add(scale(rh, Math.sin(b)), scale(u1, Math.cos(b)));
  return { f, r, u };
}

/** Simple aircraft model in body coordinates [forward, right, up]. */
const MODEL: { name: string; pts: Vec3[]; role: 'fuselage' | 'wing' | 'tail' | 'fin' | 'canopy' }[] = [
  {
    name: 'fuselage',
    role: 'fuselage',
    pts: [
      [3.2, 0, 0],
      [1.5, 0.35, 0],
      [-3, 0.3, 0],
      [-3, -0.3, 0],
      [1.5, -0.35, 0],
    ],
  },
  {
    name: 'wing',
    role: 'wing',
    pts: [
      [0.8, 0.3, 0],
      [-1.1, 3.3, 0],
      [-1.7, 3.3, 0],
      [-1.4, 0.3, 0],
      [-1.4, -0.3, 0],
      [-1.7, -3.3, 0],
      [-1.1, -3.3, 0],
      [0.8, -0.3, 0],
    ],
  },
  {
    name: 'tail',
    role: 'tail',
    pts: [
      [-2.2, 0.25, 0],
      [-2.9, 1.3, 0],
      [-3.2, 1.3, 0],
      [-3.1, 0, 0],
      [-3.2, -1.3, 0],
      [-2.9, -1.3, 0],
      [-2.2, -0.25, 0],
    ],
  },
  {
    name: 'fin',
    role: 'fin',
    pts: [
      [-2.0, 0, 0],
      [-3.0, 0, 1.4],
      [-3.25, 0, 1.4],
      [-3.1, 0, 0],
    ],
  },
  {
    name: 'canopy',
    role: 'canopy',
    pts: [
      [2.2, 0, 0.05],
      [1.5, 0.18, 0.35],
      [0.7, 0, 0.4],
      [1.5, -0.18, 0.35],
    ],
  },
];

export interface SilhouettePart {
  role: 'fuselage' | 'wing' | 'tail' | 'fin' | 'canopy';
  points: [number, number][];
  depth: number;
}

/** Viewer stands south of the aircraft, looking north, slightly above it. */
const VIEW_ELEVATION = rad(18);

function project(world: Vec3): { x: number; y: number; depth: number } {
  const [x, y, z] = world;
  const c = Math.cos(VIEW_ELEVATION);
  const s = Math.sin(VIEW_ELEVATION);
  const yv = y * c - z * s; // tilt the view down a little
  const zv = y * s + z * c;
  return { x, y: -yv, depth: zv };
}

/** Project the model into 2D SVG coordinates, sorted far-to-near for painting. */
export function silhouette(att: Attitude): SilhouettePart[] {
  const { f, r, u } = bodyAxes(att);
  const toWorld = ([a, b, c]: Vec3): Vec3 => add(add(scale(f, a), scale(r, b)), scale(u, c));
  return MODEL.map((part) => {
    const proj = part.pts.map((p) => project(toWorld(p)));
    return {
      role: part.role,
      points: proj.map(
        (p) => [Math.round(p.x * 1000) / 1000, Math.round(p.y * 1000) / 1000] as [number, number],
      ),
      depth: proj.reduce((s, p) => s + p.depth, 0) / proj.length,
    };
  }).sort((a, b) => b.depth - a.depth);
}

/** A stable fingerprint of a silhouette, used in tests to check uniqueness. */
export function silhouetteSignature(att: Attitude): string {
  return silhouette(att)
    .map((p) => `${p.role}:${p.points.map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`).join(' ')}`)
    .sort()
    .join('|');
}

/** Nose direction recovered from the model: used to verify the silhouette encodes the attitude. */
export function noseVector(att: Attitude): Vec3 {
  return bodyAxes(att).f;
}
