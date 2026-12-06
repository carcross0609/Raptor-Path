import { createRng } from '../lib/rng';
import { reviewCard } from '../lib/srs';
import { todayISO } from '../lib/dates';
import { db } from '../db';
import { MixedTex, Tex } from '../components/Tex';
import { generateMathItem } from './math';
import { generateTable, generateTableItem } from './tableReading';
import { generateInstrumentItem, type Attitude } from './instrument';
import { generateBlockItem } from './blockCounting';
import { generateOrientationItem } from './orientation';
import { aviationItem, vocabItem } from './quiz';
import {
  AttitudeIndicator,
  BlockFigure,
  HeadingIndicator,
  OrientationMap,
  Silhouette,
  TableView,
} from './visuals';
import type { RenderItem } from './DrillRunner';
import type { DrillKind, VocabCard } from '../types';

export interface DrillInfo {
  id: DrillKind;
  title: string;
  blurb: string;
  practiceOnly?: string;
}

export const DRILLS: DrillInfo[] = [
  { id: 'math', title: 'Math', blurb: 'Arithmetic word problems and math knowledge, with worked solutions.' },
  { id: 'tableReading', title: 'Table Reading', blurb: 'Find the value at (X, Y) in a dense grid, fast.' },
  {
    id: 'instrumentComprehension',
    title: 'Instrument Comprehension',
    blurb: 'Match the attitude and heading dials to the right aircraft.',
  },
  { id: 'blockCounting', title: 'Block Counting', blurb: 'How many blocks does the numbered block touch?' },
  { id: 'vocab', title: 'Vocabulary', blurb: 'Spaced-repetition flashcards plus timed definition sets.' },
  {
    id: 'aviationInfo',
    title: 'Aviation Information',
    blurb: 'Original questions on aerodynamics, instruments, airspace, weather and more.',
  },
  {
    id: 'orientation',
    title: 'Orientation',
    blurb: 'A TBAS-style warm-up: where is the landmark relative to your nose?',
    practiceOnly: 'Practice only, not the real TBAS.',
  },
];

const fmtHeading = (h: number) => String(h).padStart(3, '0');
const attLabel = (a: Attitude) =>
  `${a.pitch > 0 ? 'climbing' : a.pitch < 0 ? 'diving' : 'level'}, ${a.bank === 0 ? 'wings level' : `${Math.abs(a.bank)}° ${a.bank > 0 ? 'right' : 'left'} bank`}, heading ${fmtHeading(a.heading)}`;

/** Build the item factory for a drill. Pure generators live in src/practice/*.ts. */
export function itemFactory(
  drill: DrillKind,
  setSeed: number,
  cards: VocabCard[],
): (seed: number, index: number) => RenderItem {
  switch (drill) {
    case 'math':
      return (seed) => {
        const it = generateMathItem(seed);
        return {
          key: `m-${seed}`,
          prompt: (
            <div>
              <p className="text-xs uppercase tracking-wide text-muted">{it.topic}</p>
              <p className="mt-1 text-base leading-relaxed">
                <MixedTex text={it.prompt} />
              </p>
            </div>
          ),
          choices: it.choices.map((c) => <Tex key={c} tex={c} />),
          choiceLabels: it.choices,
          answerIndex: it.answerIndex,
          explanation: (
            <div>
              {it.steps.map((s, i) => (
                <div key={i} className="overflow-x-auto">
                  <Tex tex={s} display />
                </div>
              ))}
              {it.tip && <p className="text-muted">Tip: {it.tip}</p>}
            </div>
          ),
        };
      };
    case 'tableReading': {
      const grid = generateTable(setSeed);
      return (seed) => {
        const it = generateTableItem(grid, createRng(seed));
        return {
          key: `t-${seed}`,
          prompt: (
            <div>
              <p className="mb-2 text-base">
                Find the value at{' '}
                <strong className="font-mono text-accent">X = {it.x > 0 ? `+${it.x}` : it.x}</strong>,{' '}
                <strong className="font-mono text-accent">Y = {it.y > 0 ? `+${it.y}` : it.y}</strong>
              </p>
              <TableView grid={grid} />
            </div>
          ),
          choices: it.choices.map((c) => (
            <span key={c} className="font-mono text-base">
              {c}
            </span>
          )),
          choiceLabels: it.choices,
          answerIndex: it.answerIndex,
          choiceLayout: 'grid',
          explanation: (
            <p>
              Go across the top to X = {it.x}, then down the side to Y = {it.y}. The cell holds{' '}
              {it.choices[it.answerIndex]}.
            </p>
          ),
        };
      };
    }
    case 'instrumentComprehension':
      return (seed) => {
        const it = generateInstrumentItem(seed);
        const a = it.attitude;
        return {
          key: `i-${seed}`,
          prompt: (
            <div>
              <p className="mb-2">
                Which aircraft matches these instruments? You are looking north, slightly from above.
              </p>
              <div className="flex flex-wrap justify-center gap-4">
                <figure className="text-center">
                  <AttitudeIndicator bank={a.bank} pitch={a.pitch} />
                  <figcaption className="text-xs text-muted">Attitude</figcaption>
                </figure>
                <figure className="text-center">
                  <HeadingIndicator heading={a.heading} />
                  <figcaption className="text-xs text-muted">Heading</figcaption>
                </figure>
              </div>
            </div>
          ),
          choices: it.options.map((o, i) => <Silhouette key={i} attitude={o} size={104} />),
          choiceLabels: it.options.map(attLabel),
          choiceLayout: 'grid',
          answerIndex: it.answerIndex,
          explanation: (
            <p>
              The dials show {attLabel(a)}. Read bank first (it rules out the most choices), then pitch, then
              heading. Heading 090 points the nose right, 270 left, 000 away from you and 180 toward you.
            </p>
          ),
        };
      };
    case 'blockCounting':
      return (seed) => {
        const it = generateBlockItem(seed);
        return {
          key: `b-${seed}`,
          prompt: (
            <div>
              <p className="mb-2">
                How many other blocks does block <strong className="text-accent">{it.askLabel}</strong> touch?
                Count face contact only (sides, top and bottom).
              </p>
              <BlockFigure blocks={it.blocks} labeled={it.labeled} highlight={it.askLabel} />
            </div>
          ),
          choices: it.choices.map((c) => (
            <span key={c} className="font-mono text-base">
              {c}
            </span>
          )),
          choiceLabels: it.choices,
          choiceLayout: 'grid',
          answerIndex: it.answerIndex,
          explanation: (
            <p>
              Block {it.askLabel} touches {it.answer} other block{it.answer === 1 ? '' : 's'}. Check each
              face: above, below and every side, including hidden blocks underneath.
            </p>
          ),
        };
      };
    case 'aviationInfo':
      return (seed) => {
        const it = aviationItem(seed);
        return {
          key: `a-${seed}`,
          prompt: <p className="text-base">{it.prompt}</p>,
          choices: it.choices,
          choiceLabels: it.choices,
          answerIndex: it.answerIndex,
          explanation: <p>{it.explanation}</p>,
        };
      };
    case 'vocab':
      return (seed) => {
        const it = vocabItem(seed, cards);
        return {
          key: `v-${seed}`,
          prompt: (
            <p>
              Choose the best definition of <strong className="text-lg text-accent">{it.prompt}</strong>
            </p>
          ),
          choices: it.choices,
          choiceLabels: it.choices,
          answerIndex: it.answerIndex,
          explanation: <p>{it.explanation}</p>,
          onAnswered: async (correct) => {
            const card = await db.vocab.get(it.cardId!);
            if (card) await db.vocab.put(reviewCard(card, correct ? 'good' : 'again', todayISO()));
          },
        };
      };
    case 'orientation':
      return (seed) => {
        const it = generateOrientationItem(seed);
        return {
          key: `o-${seed}`,
          prompt: (
            <div>
              <p className="mb-1 text-xs font-semibold uppercase text-warn">
                Practice only, not the real TBAS.
              </p>
              <p className="mb-2">
                You are flying heading{' '}
                <strong className="font-mono text-accent">{fmtHeading(it.heading)}°</strong>. The map is
                rotated (see the red N). Relative to your nose, where is the{' '}
                <strong>{it.landmarkName.toLowerCase()}</strong>?
              </p>
              <OrientationMap item={it} />
            </div>
          ),
          choices: it.choices,
          choiceLabels: it.choices,
          answerIndex: it.answerIndex,
          explanation: (
            <p>
              The landmark's true bearing is {fmtHeading(it.landmarkBearing)}°. Bearing minus heading ={' '}
              {(((it.landmarkBearing - it.heading) % 360) + 360) % 360}°, which is {it.relative.toLowerCase()}
              .
            </p>
          ),
        };
      };
  }
}
