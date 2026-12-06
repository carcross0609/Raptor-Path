import { useMemo } from 'react';

const W = 1600;
const H = 900;
const HORIZON = 560;

/** Terrain contour lines, periodic over W so two copies tile seamlessly while drifting. */
function contourPaths(): { d: string; opacity: number }[] {
  const out: { d: string; opacity: number }[] = [];
  for (let i = 0; i < 16; i++) {
    const t = i / 15;
    const y0 = HORIZON + 6 + Math.pow(t, 1.7) * (H - HORIZON + 40);
    const amp = 3 + t * 26;
    const pts: string[] = [];
    for (let x = 0; x <= W * 2; x += 32) {
      const p = (x / W) * Math.PI * 2;
      const y =
        y0 +
        amp * (Math.sin(p * 2 + i * 0.9) * 0.6 + Math.sin(p * 5 + i * 1.7) * 0.3 + Math.sin(p * 9 + i) * 0.1);
      pts.push(`${x},${y.toFixed(1)}`);
    }
    out.push({ d: `M${pts.join(' L')}`, opacity: 0.1 + t * 0.32 });
  }
  return out;
}

/**
 * F-22 side profile, traced by eye from a reference image as original vector art.
 * Coordinates are drawn nose-left on a 200-unit-long airframe, then mirrored so the jet flies right.
 */
const SIDE: [number, number][] = [
  [4, 60.8], // nose tip
  [14, 58],
  [25, 54.5],
  [30, 52.5], // canopy front
  [36, 49],
  [42, 47.2],
  [47, 46.8], // canopy top
  [53, 47.5],
  [60, 49], // canopy rear
  [70, 50.5],
  [100, 52.5],
  [136, 54.5], // fin leading-edge root
  [150, 29.7], // fin tip, front
  [163, 29.7], // fin tip, rear
  [176, 59], // fin trailing-edge root
  [188, 60],
  [196, 60.6], // stabilator tip
  [196, 61.2],
  [186, 63], // nozzle
  [166, 66],
  [150, 69],
  [130, 70],
  [72, 70.5], // belly
  [65, 68],
  [60, 64], // intake
  [50, 63],
  [30, 63.5],
  [15, 62.5],
  [4, 61.2],
];
const CANOPY: [number, number][] = [
  [30.5, 52.6],
  [36, 49.2],
  [42, 47.5],
  [47, 47.1],
  [53, 47.8],
  [59.5, 49.2],
  [54, 51.2],
  [33, 53.4],
];
const INTAKE: [number, number][] = [
  [57, 59.8],
  [63.5, 65],
  [60, 66.5],
  [55.5, 60.4],
];

const flip = (pts: [number, number][]) => pts.map(([x, y]) => [200 - x, y] as [number, number]);
const toPath = (pts: [number, number][]) => `M${pts.map(([x, y]) => `${x},${y}`).join(' L')} Z`;

/** Distance (in SVG units) the contrail stretches behind the jet. */
const TRAIL = 1100;
/** Nozzle exit after mirroring (the jet faces right). */
const NOZZLE: [number, number] = [14, 62.8];
/** On-screen pixels per SVG unit: the airframe is about 130 px long. */
const PX = 0.65;

/**
 * The F-22 with its contrail drawn in the same frame, so the trail always leaves
 * exactly from the nozzle. It forms a short way back, then widens, softens and fades.
 */
function F22WithTrail() {
  const [nx, ny] = NOZZLE;
  const trail = `M${nx},${ny - 0.8} C ${nx - 250},${ny - 1.6} ${nx - 650},${ny - 5} ${nx - TRAIL},${ny - 9}
    L ${nx - TRAIL},${ny + 9} C ${nx - 650},${ny + 5} ${nx - 250},${ny + 1.6} ${nx},${ny + 0.8} Z`;
  const minX = nx - TRAIL;
  const width = 200 - minX;
  return (
    <svg
      viewBox={`${minX} 26 ${width} 48`}
      width={width * PX}
      height={48 * PX}
      aria-hidden="true"
      className="block"
      style={{ transform: 'rotate(-12deg)', transformOrigin: `${((190 - minX) / width) * 100}% 60%` }}
    >
      <defs>
        <linearGradient id="trail-fade" gradientUnits="userSpaceOnUse" x1={nx} y1="0" x2={minX} y2="0">
          <stop offset="0" stopColor="rgb(241 240 234)" stopOpacity="0" />
          <stop offset="0.02" stopColor="rgb(241 240 234)" stopOpacity="0.65" />
          <stop offset="0.15" stopColor="rgb(241 240 234)" stopOpacity="0.4" />
          <stop offset="0.6" stopColor="rgb(241 240 234)" stopOpacity="0.1" />
          <stop offset="1" stopColor="rgb(241 240 234)" stopOpacity="0" />
        </linearGradient>
        <filter id="trail-soft" x="-5%" y="-300%" width="110%" height="700%">
          <feGaussianBlur stdDeviation="1.4" />
        </filter>
        <linearGradient id="f22-shade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="rgb(206 207 203)" />
          <stop offset="0.6" stopColor="rgb(168 170 167)" />
          <stop offset="1" stopColor="rgb(120 122 120)" />
        </linearGradient>
      </defs>
      <g className="trail-grow" filter="url(#trail-soft)">
        <path d={trail} fill="url(#trail-fade)" />
      </g>
      <path d={toPath(flip(SIDE))} fill="url(#f22-shade)" />
      <path d={toPath(flip(CANOPY))} fill="rgb(40 44 48)" />
      <path d={toPath(flip(INTAKE))} fill="rgb(70 72 72)" />
      {/* Chine edge and stabilator line */}
      <g fill="none" stroke="rgb(90 92 92)" strokeWidth="0.5">
        <path d={`M196,61 L145,59.6 L70,59.2 L12,60.6`} />
        <path d={`M40,62 L5,61`} />
      </g>
    </svg>
  );
}

/** Full-bleed animated backdrop for the Dashboard hero: dusk horizon, drifting terrain and the F-22 pass. Decorative only. */
export function HeroScene() {
  const contours = useMemo(contourPaths, []);
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        preserveAspectRatio="xMidYMid slice"
        className="hero-backdrop absolute inset-0 h-full w-full"
      >
        <defs>
          <linearGradient id="hero-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#010101" />
            <stop offset="0.45" stopColor="#0b0907" />
            <stop offset="0.6" stopColor="#3a2410" />
            <stop offset="0.625" stopColor="#6b4319" />
            <stop offset="0.64" stopColor="#1a120a" />
            <stop offset="1" stopColor="#010101" />
          </linearGradient>
          <radialGradient id="hero-sun" cx="0.5" cy="0.62" r="0.35">
            <stop offset="0" stopColor="#d08a3a" stopOpacity="0.35" />
            <stop offset="1" stopColor="#d08a3a" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="hero-fade" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0.55" stopColor="#010101" stopOpacity="0" />
            <stop offset="1" stopColor="#010101" stopOpacity="1" />
          </linearGradient>
        </defs>
        <rect width={W} height={H} fill="url(#hero-sky)" />
        <rect width={W} height={H} fill="url(#hero-sun)" />
        <g className="drift">
          {contours.map((c, i) => (
            <path
              key={i}
              d={c.d}
              fill="none"
              stroke="rgb(241 240 234)"
              strokeOpacity={c.opacity}
              strokeWidth="1"
            />
          ))}
        </g>
        <rect width={W} height={H} fill="url(#hero-fade)" />
      </svg>

      {/* F-22 fly-by; the contrails are part of the same drawing */}
      <div className="flyby absolute left-0 top-0">
        <F22WithTrail />
      </div>
    </div>
  );
}
