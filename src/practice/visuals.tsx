import { useId, useMemo } from 'react';
import type { Attitude } from './instrument';
import { silhouette } from './instrument';
import { isoFaces, labelPositions, type Block } from './blockCounting';
import type { TableGrid } from './tableReading';
import type { OrientationItem } from './orientation';

/* ---------------- Instrument Comprehension ---------------- */

/** Attitude indicator: sky/ground card rotated opposite the bank and shifted by pitch. */
export function AttitudeIndicator({
  bank,
  pitch,
  size = 150,
}: {
  bank: number;
  pitch: number;
  size?: number;
}) {
  const shift = pitch * 1.6; // px per degree
  const clipId = `ai-clip-${useId().replace(/:/g, '')}`;
  return (
    <svg viewBox="-60 -60 120 120" width={size} height={size} role="img" aria-label="Attitude indicator">
      <defs>
        <clipPath id={clipId}>
          <circle r="50" />
        </clipPath>
      </defs>
      <circle r="58" fill="#1f2937" />
      <g clipPath={`url(#${clipId})`}>
        <g transform={`rotate(${-bank}) translate(0 ${shift})`}>
          <rect x="-150" y="-150" width="300" height="150" fill="#2b8fd6" />
          <rect x="-150" y="0" width="300" height="150" fill="#8a5a2b" />
          <line x1="-150" x2="150" y1="0" y2="0" stroke="#fff" strokeWidth="1.5" />
          {[-20, -10, 10, 20].map((p) => (
            <line key={p} x1={-10} x2={10} y1={-p * 1.6} y2={-p * 1.6} stroke="#fff" strokeWidth="1" />
          ))}
        </g>
      </g>
      {/* bank scale */}
      {[-60, -45, -30, -20, -10, 0, 10, 20, 30, 45, 60].map((a) => (
        <line
          key={a}
          x1="0"
          x2="0"
          y1={-50}
          y2={a % 30 === 0 ? -57 : -54}
          stroke="#fff"
          strokeWidth="1.2"
          transform={`rotate(${a})`}
        />
      ))}
      <g transform={`rotate(${-bank})`}>
        <path d="M0 -49 L-4 -43 L4 -43 Z" fill="#fbbf24" />
      </g>
      {/* fixed miniature aircraft */}
      <path
        d="M-30 0 H-10 L-5 5 M30 0 H10 L5 5"
        stroke="#fbbf24"
        strokeWidth="3"
        fill="none"
        strokeLinecap="round"
      />
      <circle r="2.5" fill="#fbbf24" />
    </svg>
  );
}

/** Heading indicator: compass card rotated so the current heading is at the top. */
export function HeadingIndicator({ heading, size = 150 }: { heading: number; size?: number }) {
  const labels = [
    { a: 0, t: 'N' },
    { a: 90, t: 'E' },
    { a: 180, t: 'S' },
    { a: 270, t: 'W' },
  ];
  return (
    <svg viewBox="-60 -60 120 120" width={size} height={size} role="img" aria-label="Heading indicator">
      <circle r="58" fill="#1f2937" />
      <circle r="50" fill="#0b1220" />
      <g transform={`rotate(${-heading})`}>
        {Array.from({ length: 36 }, (_, i) => i * 10).map((a) => (
          <line
            key={a}
            x1="0"
            x2="0"
            y1="-50"
            y2={a % 30 === 0 ? -42 : -46}
            stroke="#fff"
            strokeWidth="1"
            transform={`rotate(${a})`}
          />
        ))}
        {labels.map((l) => (
          <text
            key={l.t}
            transform={`rotate(${l.a}) translate(0 -32)`}
            textAnchor="middle"
            dominantBaseline="middle"
            fill="#fff"
            fontSize="12"
            fontWeight="700"
          >
            {l.t}
          </text>
        ))}
      </g>
      <path d="M0 -52 L-5 -60 L5 -60 Z" fill="#fbbf24" />
      <path
        d="M0 -12 L0 12 M-10 2 L10 2 M-4 10 L4 10"
        stroke="#fbbf24"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

const PART_FILL: Record<string, string> = {
  fuselage: '#cbd5e1',
  wing: '#94a3b8',
  tail: '#94a3b8',
  fin: '#64748b',
  canopy: '#22d3ee',
};

/** An aircraft silhouette as seen from the south, looking north, slightly above. */
export function Silhouette({ attitude, size = 120 }: { attitude: Attitude; size?: number }) {
  const parts = useMemo(() => silhouette(attitude), [attitude]);
  return (
    <svg viewBox="-3.7 -3.7 7.4 7.4" width={size} height={size} aria-hidden="true">
      {parts.map((p, i) => (
        <polygon
          key={i}
          points={p.points.map(([x, y]) => `${x},${y}`).join(' ')}
          fill={PART_FILL[p.role]}
          stroke="#0f172a"
          strokeWidth="0.06"
          strokeLinejoin="round"
        />
      ))}
    </svg>
  );
}

/* ---------------- Block Counting ---------------- */

const FACE_FILL = { top: '#cbd5e1', left: '#94a3b8', right: '#64748b' };

export function BlockFigure({
  blocks,
  labeled,
  highlight,
}: {
  blocks: Block[];
  labeled: { label: number; blockId: number }[];
  highlight?: number;
}) {
  const faces = useMemo(() => isoFaces(blocks), [blocks]);
  const spots = useMemo(() => labelPositions(blocks, faces), [blocks, faces]);
  const xs = faces.flatMap((f) => f.points.map((p) => p[0]));
  const ys = faces.flatMap((f) => f.points.map((p) => p[1]));
  const pad = 0.6;
  const vb = [
    Math.min(...xs) - pad,
    Math.min(...ys) - pad,
    Math.max(...xs) - Math.min(...xs) + 2 * pad,
    Math.max(...ys) - Math.min(...ys) + 2 * pad,
  ];
  return (
    <svg
      viewBox={vb.join(' ')}
      className="mx-auto h-auto w-full max-w-md"
      role="img"
      aria-label="Stack of blocks with numbered labels"
    >
      {faces.map((f, i) => (
        <g key={i}>
          <polygon points={f.points.map((p) => p.join(',')).join(' ')} fill={FACE_FILL[f.kind]} />
          {f.edges.map(([a, b], j) => (
            <line
              key={j}
              x1={a[0]}
              y1={a[1]}
              x2={b[0]}
              y2={b[1]}
              stroke="#0f172a"
              strokeWidth="0.05"
              strokeLinecap="round"
            />
          ))}
        </g>
      ))}
      {labeled.map((l) => {
        const p = spots.get(l.blockId);
        if (!p) return null;
        const hot = l.label === highlight;
        return (
          <g key={l.label}>
            <circle cx={p[0]} cy={p[1]} r="0.32" fill={hot ? '#fbbf24' : '#0f172a'} />
            <text
              x={p[0]}
              y={p[1]}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize="0.42"
              fontWeight="700"
              fill={hot ? '#0f172a' : '#fff'}
            >
              {l.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

/* ---------------- Table Reading ---------------- */

export function TableView({ grid, x, y }: { grid: TableGrid; x?: number; y?: number }) {
  return (
    <div
      className="max-h-[420px] overflow-auto rounded-lg border border-line"
      tabIndex={0}
      role="region"
      aria-label="Table: X values across the top, Y values down the side"
    >
      <table className="border-collapse font-mono text-[11px] leading-none text-ink">
        <thead>
          <tr>
            <th scope="col" className="sticky left-0 top-0 z-20 bg-panel2 px-1 py-1 text-muted">
              Y \ X
            </th>
            {grid.xs.map((cx) => (
              <th
                key={cx}
                scope="col"
                className={`sticky top-0 z-10 bg-panel2 px-1 py-1 ${cx === x ? 'text-accent' : 'text-muted'}`}
              >
                {cx > 0 ? `+${cx}` : cx}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {grid.ys.map((ry, r) => (
            <tr key={ry}>
              <th
                scope="row"
                className={`sticky left-0 z-10 bg-panel2 px-1 py-[3px] ${ry === y ? 'text-accent' : 'text-muted'}`}
              >
                {ry > 0 ? `+${ry}` : ry}
              </th>
              {grid.values[r].map((v, c) => (
                <td key={c} className="border border-line/40 px-1 py-[3px] text-center">
                  {v}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ---------------- Orientation ---------------- */

export function OrientationMap({ item }: { item: OrientationItem }) {
  // Map is drawn rotated: true north points toward `mapRotation` degrees on screen.
  const toScreen = (bearing: number, r: number) => {
    const a = ((bearing + item.mapRotation) * Math.PI) / 180;
    return [Math.sin(a) * r, -Math.cos(a) * r];
  };
  const [lx, ly] = toScreen(item.landmarkBearing, 38);
  const [nx, ny] = toScreen(0, 50);
  return (
    <svg
      viewBox="-60 -60 120 120"
      className="mx-auto w-full max-w-xs"
      role="img"
      aria-label={`Map rotated so north points ${item.mapRotation} degrees clockwise from the top. Landmark: ${item.landmarkName}.`}
    >
      <rect x="-60" y="-60" width="120" height="120" rx="8" fill="#14301f" />
      <g transform={`rotate(${item.mapRotation})`}>
        <path d="M-60 20 Q -20 0 0 25 T 60 10" stroke="#3b82f6" strokeWidth="3" fill="none" opacity="0.6" />
        <path d="M-10 -60 L 5 60" stroke="#a8a29e" strokeWidth="2" opacity="0.5" />
      </g>
      <line x1="0" y1="0" x2={nx} y2={ny} stroke="#f87171" strokeWidth="1.5" />
      <text
        x={nx * 1.08}
        y={ny * 1.08}
        textAnchor="middle"
        dominantBaseline="middle"
        fill="#f87171"
        fontSize="9"
        fontWeight="700"
      >
        N
      </text>
      <rect x={lx - 5} y={ly - 5} width="10" height="10" fill="#fbbf24" stroke="#0f172a" />
      <text x={lx} y={ly + 12} textAnchor="middle" fill="#fff" fontSize="6">
        {item.landmarkName}
      </text>
      <circle r="3.5" fill="#22d3ee" stroke="#0f172a" />
    </svg>
  );
}
