import { createRng } from '../lib/rng';

export const SECTORS = [
  'Ahead',
  'Ahead-right',
  'Right',
  'Behind-right',
  'Behind',
  'Behind-left',
  'Left',
  'Ahead-left',
] as const;
export type Sector = (typeof SECTORS)[number];

export interface OrientationItem {
  mapRotation: number; // degrees the map is rotated (north arrow points here)
  heading: number; // aircraft heading, degrees true
  landmarkBearing: number; // true bearing from aircraft to landmark
  landmarkName: string;
  relative: Sector;
  choices: Sector[];
  answerIndex: number;
}

const LANDMARKS = [
  'Water tower',
  'Radio mast',
  'Lake',
  'Stadium',
  'Bridge',
  'Grain silo',
  'Lighthouse',
  'Quarry',
];

const norm = (d: number) => ((d % 360) + 360) % 360;

/** Relative position of a landmark: (bearing − heading), in 45° sectors. */
export function relativeSector(heading: number, bearing: number): Sector {
  return SECTORS[Math.round(norm(bearing - heading) / 45) % 8];
}

export function generateOrientationItem(seed: number): OrientationItem {
  const rng = createRng(seed);
  const heading = rng.int(0, 23) * 15;
  const k = rng.int(0, 7);
  const landmarkBearing = norm(heading + k * 45);
  const relative = relativeSector(heading, landmarkBearing);
  const idx = SECTORS.indexOf(relative);
  // Common mistakes: mirrored left/right, opposite, and neighbors.
  const mirror = SECTORS[(8 - idx) % 8];
  const opposite = SECTORS[(idx + 4) % 8];
  const neighbors = [SECTORS[(idx + 1) % 8], SECTORS[(idx + 7) % 8], SECTORS[(idx + 2) % 8]];
  const wrong = [...new Set([mirror, opposite, ...neighbors])].filter((s) => s !== relative).slice(0, 4);
  const choices = rng.shuffle([relative, ...wrong]);
  return {
    mapRotation: rng.int(0, 11) * 30,
    heading,
    landmarkBearing,
    landmarkName: rng.pick(LANDMARKS),
    relative,
    choices,
    answerIndex: choices.indexOf(relative),
  };
}
