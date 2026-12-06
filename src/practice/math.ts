import { createRng, type Rng } from '../lib/rng';
import { buildChoices, fmtNum } from './choices';

export interface MathItem {
  topic: string;
  /** Text with inline math between $…$ delimiters. */
  prompt: string;
  /** Each choice is a TeX string. */
  choices: string[];
  answerIndex: number;
  /** Worked solution, one TeX line per step. */
  steps: string[];
  /** Short plain-English note on the trap the distractors were built from. */
  tip?: string;
}

type Template = (rng: Rng) => MathItem;

const money = (n: number) => `\\$${fmtNum(n)}`;
const num = (n: number) => fmtNum(n);

/* ---------------- Arithmetic reasoning ---------------- */

const distance: Template = (rng) => {
  const s = rng.pick([90, 110, 120, 135, 140, 150, 160, 180, 210, 240]);
  const t = rng.pick([1.5, 2, 2.5, 3, 3.5, 4]);
  const d = s * t;
  return {
    topic: 'Rate × time = distance',
    prompt: `An aircraft cruises at $${s}$ knots for $${t}$ hours. How many nautical miles does it cover?`,
    ...buildChoices(rng, d, [s + t, s * (t + 1), (s * t) / 2, s * Math.floor(t)], num),
    steps: [`d = r \\times t`, `d = ${s} \\times ${t}`, `d = ${num(d)}\\ \\text{NM}`],
    tip: 'Watch for answers that drop the half hour.',
  };
};

const travelTime: Template = (rng) => {
  const s = rng.pick([100, 120, 150, 180, 200, 240, 300]);
  const tMin = rng.pick([30, 45, 60, 90, 120, 150]);
  const d = (s * tMin) / 60;
  return {
    topic: 'Rate × time = distance',
    prompt: `A jet flies $${num(d)}$ nautical miles at $${s}$ knots. How many minutes does the trip take?`,
    ...buildChoices(rng, tMin, [d / s, (d / s) * 100, tMin + 15, tMin - 15, (s / d) * 60], num),
    steps: [
      `t = \\dfrac{d}{r} = \\dfrac{${num(d)}}{${s}} = ${num(d / s)}\\ \\text{h}`,
      `${num(d / s)} \\times 60 = ${tMin}\\ \\text{min}`,
    ],
    tip: 'Convert hours to minutes at the end.',
  };
};

const work: Template = (rng) => {
  const [a, b] = rng.pick([
    [3, 6],
    [4, 12],
    [6, 12],
    [10, 15],
    [12, 24],
    [20, 30],
    [6, 3],
    [12, 4],
    [5, 20],
    [9, 18],
  ] as const);
  const t = (a * b) / (a + b);
  return {
    topic: 'Work problems',
    prompt: `One crew can refuel a jet in $${a}$ hours. A second crew can do it in $${b}$ hours. Working together, how many hours will it take?`,
    ...buildChoices(rng, t, [(a + b) / 2, a + b, Math.abs(a - b), Math.min(a, b) / 2 + 1], num),
    steps: [
      `\\text{Rates: } \\tfrac{1}{${a}} + \\tfrac{1}{${b}} = \\tfrac{${a + b}}{${a * b}}`,
      `t = \\dfrac{${a * b}}{${a + b}} = ${num(t)}`,
    ],
    tip: 'Average time is a trap: add the rates, not the times.',
  };
};

const mixture: Template = (rng) => {
  for (;;) {
    const x = rng.pick([2, 3, 4, 5, 6, 8, 10]);
    const y = rng.pick([2, 3, 4, 5, 6, 8, 10]);
    const p = rng.pick([10, 20, 30, 40]);
    const q = rng.pick([50, 60, 70, 80, 90]);
    const r = (x * p + y * q) / (x + y);
    if (!Number.isInteger(r)) continue;
    return {
      topic: 'Mixtures',
      prompt: `You mix $${x}$ liters of a $${p}\\%$ solution with $${y}$ liters of a $${q}\\%$ solution. What is the concentration of the mixture, in percent?`,
      ...buildChoices(rng, r, [(p + q) / 2, p + q, (x * p + y * q) / 10, q - p], num),
      steps: [
        `\\text{Amount} = ${x}(0.${String(p).padStart(2, '0')}) + ${y}(0.${String(q).padStart(2, '0')}) = ${num((x * p + y * q) / 100)}`,
        `\\text{Concentration} = \\dfrac{${num((x * p + y * q) / 100)}}{${x + y}} = ${num(r / 100)} = ${r}\\%`,
      ],
      tip: 'A simple average only works when the amounts are equal.',
    };
  }
};

const discount: Template = (rng) => {
  const price = rng.pick([40, 60, 80, 120, 150, 200, 240, 360]);
  const pct = rng.pick([10, 15, 20, 25, 30, 40]);
  const sale = price * (1 - pct / 100);
  return {
    topic: 'Percentages',
    prompt: `A headset costs $\\$${price}$. It goes on sale for $${pct}\\%$ off. What is the sale price?`,
    ...buildChoices(
      rng,
      sale,
      [(price * pct) / 100, price - pct, price * (1 + pct / 100), price * (1 - pct / 1000)],
      money,
    ),
    steps: [
      `\\text{Discount} = ${price} \\times ${num(pct / 100)} = ${num((price * pct) / 100)}`,
      `${price} - ${num((price * pct) / 100)} = ${num(sale)}`,
    ],
    tip: 'Don’t stop at the discount amount: subtract it.',
  };
};

const percentChange: Template = (rng) => {
  const a = rng.pick([20, 25, 40, 50, 80, 120, 200]);
  const pct = rng.pick([10, 20, 25, 50, 75]);
  const up = rng.chance(0.5);
  const b = a * (1 + ((up ? 1 : -1) * pct) / 100);
  return {
    topic: 'Percentages',
    prompt: `A fuel load changes from $${a}$ gallons to $${num(b)}$ gallons. What is the percent ${up ? 'increase' : 'decrease'}?`,
    ...buildChoices(
      rng,
      pct,
      [Math.abs(b - a), (Math.abs(b - a) / b) * 100, pct * 2, 100 - pct],
      (n) => `${fmtNum(n)}\\%`,
    ),
    steps: [
      `\\text{Change} = |${num(b)} - ${a}| = ${num(Math.abs(b - a))}`,
      `\\dfrac{${num(Math.abs(b - a))}}{${a}} \\times 100 = ${pct}\\%`,
    ],
    tip: 'Divide by the starting value, not the new value.',
  };
};

const ratio: Template = (rng) => {
  const a = rng.int(2, 7);
  let b = rng.int(2, 9);
  if (b === a) b += 1;
  const k = rng.int(3, 12);
  const total = (a + b) * k;
  const larger = Math.max(a, b) * k;
  return {
    topic: 'Ratios',
    prompt: `A squadron's ratio of jets to trainers is $${a}:${b}$. There are $${total}$ aircraft in all. How many are ${a > b ? 'jets' : 'trainers'}?`,
    ...buildChoices(
      rng,
      larger,
      [Math.min(a, b) * k, total / Math.max(a, b), (total * Math.max(a, b)) / Math.min(a, b), total / 2],
      num,
    ),
    steps: [
      `\\text{Parts} = ${a} + ${b} = ${a + b}`,
      `\\text{One part} = \\dfrac{${total}}{${a + b}} = ${k}`,
      `${Math.max(a, b)} \\times ${k} = ${larger}`,
    ],
  };
};

const fuelBurn: Template = (rng) => {
  const gph = rng.pick([8, 9, 10, 12, 14, 16]);
  const min = rng.pick([30, 45, 75, 90, 105, 150]);
  const gal = (gph * min) / 60;
  return {
    topic: 'Rate × time',
    prompt: `A trainer burns $${gph}$ gallons per hour. How many gallons does a $${min}$-minute flight use?`,
    ...buildChoices(rng, gal, [gph * min, gph * (min / 100), gph + min / 60, (gph * min) / 30], num),
    steps: [
      `${min}\\ \\text{min} = \\tfrac{${min}}{60}\\ \\text{h} = ${num(min / 60)}\\ \\text{h}`,
      `${gph} \\times ${num(min / 60)} = ${num(gal)}\\ \\text{gal}`,
    ],
    tip: 'Minutes are not decimal hours: 90 minutes is 1.5 h, not 0.9 h.',
  };
};

/* ---------------- Math knowledge ---------------- */

const linear: Template = (rng) => {
  const a = rng.int(2, 9);
  const x = rng.int(-6, 12);
  const b = rng.int(-15, 20);
  const c = a * x + b;
  const bTex = b >= 0 ? `+ ${b}` : `- ${-b}`;
  return {
    topic: 'Algebra',
    prompt: `Solve for $x$: $${a}x ${bTex} = ${c}$`,
    ...buildChoices(rng, x, [(c + b) / a, c - b, -x, (c - b) * a], num, 5, true),
    steps: [`${a}x = ${c} ${b >= 0 ? `- ${b}` : `+ ${-b}`}`, `${a}x = ${c - b}`, `x = ${x}`],
    tip: 'Move the constant first, with its sign flipped.',
  };
};

const exponentRules: Template = (rng) => {
  const m = rng.int(2, 9);
  const n = rng.int(2, 9);
  const kind = rng.pick(['mult', 'div', 'pow'] as const);
  const ans = kind === 'mult' ? m + n : kind === 'div' ? m - n : m * n;
  const expr =
    kind === 'mult'
      ? `x^{${m}} \\cdot x^{${n}}`
      : kind === 'div'
        ? `\\dfrac{x^{${m}}}{x^{${n}}}`
        : `\\left(x^{${m}}\\right)^{${n}}`;
  const wrong =
    kind === 'mult'
      ? [m * n, m - n, m ** 2]
      : kind === 'div'
        ? [m / n, m + n, m * n]
        : [m + n, m ** n, m - n];
  const set = buildChoices(rng, ans, wrong, (k) => `x^{${fmtNum(k)}}`, 5, true);
  return {
    topic: 'Exponents',
    prompt: `Simplify $${expr}$`,
    ...set,
    steps: [
      kind === 'mult'
        ? `\\text{Same base: add exponents}`
        : kind === 'div'
          ? `\\text{Same base: subtract exponents}`
          : `\\text{Power of a power: multiply exponents}`,
      `${expr} = x^{${ans}}`,
    ],
  };
};

const powerValue: Template = (rng) => {
  const base = rng.int(2, 6);
  const exp = base <= 3 ? rng.int(3, 5) : rng.int(2, 3);
  const v = base ** exp;
  return {
    topic: 'Exponents',
    prompt: `What is $${base}^{${exp}}$?`,
    ...buildChoices(rng, v, [base * exp, exp ** base, base ** (exp - 1), base + exp], num),
    steps: [`${base}^{${exp}} = ${Array(exp).fill(base).join(' \\times ')} = ${v}`],
    tip: 'An exponent means repeated multiplication, not base × exponent.',
  };
};

const roots: Template = (rng) => {
  const k = rng.pick([2, 3, 5, 6, 7]);
  const m = rng.int(2, 7);
  const n = k * m * m;
  const tex = (outside: number, inside: number) =>
    inside === 1 ? `${outside}` : `${outside}\\sqrt{${inside}}`;
  const correct = tex(m, k);
  const pool = [tex(k, m), tex(m * m, k), tex(m, k * 2), tex(2 * m, k), `\\sqrt{${n / 2}}`, tex(m + 1, k)];
  const seen = new Set<string>([correct]);
  const wrong = pool.filter((p) => (seen.has(p) ? false : (seen.add(p), true))).slice(0, 4);
  const choices = rng.shuffle([correct, ...wrong]);
  return {
    topic: 'Roots',
    prompt: `Simplify $\\sqrt{${n}}$`,
    choices,
    answerIndex: choices.indexOf(correct),
    steps: [`\\sqrt{${n}} = \\sqrt{${m * m} \\cdot ${k}}`, `= \\sqrt{${m * m}}\\,\\sqrt{${k}} = ${correct}`],
    tip: 'Pull out the largest perfect square.',
  };
};

const rectangle: Template = (rng) => {
  const l = rng.int(4, 20);
  const w = rng.int(3, 15);
  const askArea = rng.chance(0.5);
  const ans = askArea ? l * w : 2 * (l + w);
  return {
    topic: 'Geometry',
    prompt: `A rectangle is $${l}$ ft long and $${w}$ ft wide. What is its ${askArea ? 'area in square feet' : 'perimeter in feet'}?`,
    ...buildChoices(rng, ans, askArea ? [2 * (l + w), l + w, l * w * 2] : [l * w, l + w, 4 * l], num),
    steps: askArea
      ? [`A = l \\times w = ${l} \\times ${w} = ${l * w}`]
      : [`P = 2(l + w) = 2(${l} + ${w}) = ${ans}`],
    tip: 'Area multiplies; perimeter adds all four sides.',
  };
};

const circle: Template = (rng) => {
  const r = rng.int(2, 10);
  const askArea = rng.chance(0.6);
  const ans = askArea ? r * r : 2 * r;
  const fmtPi = (k: number) => `${fmtNum(k)}\\pi`;
  return {
    topic: 'Geometry',
    prompt: `A circle has radius $${r}$. What is its ${askArea ? 'area' : 'circumference'}?`,
    ...buildChoices(rng, ans, askArea ? [2 * r, r, 4 * r * r, r * r * 2] : [r * r, r, 4 * r], fmtPi),
    steps: askArea
      ? [`A = \\pi r^2 = \\pi (${r})^2 = ${r * r}\\pi`]
      : [`C = 2\\pi r = 2\\pi(${r}) = ${2 * r}\\pi`],
    tip: 'Area uses r squared; circumference uses 2r.',
  };
};

const pythagoras: Template = (rng) => {
  const [a0, b0, c0] = rng.pick([
    [3, 4, 5],
    [5, 12, 13],
    [8, 15, 17],
    [7, 24, 25],
  ] as const);
  const k = rng.int(1, 4);
  const [a, b, c] = [a0 * k, b0 * k, c0 * k];
  const askLeg = rng.chance(0.4);
  if (askLeg) {
    return {
      topic: 'Pythagorean theorem',
      prompt: `A right triangle has hypotenuse $${c}$ and one leg $${a}$. How long is the other leg?`,
      ...buildChoices(rng, b, [c - a, c + a, Math.round(Math.sqrt(c * c + a * a)), c], num),
      steps: [`b^2 = c^2 - a^2 = ${c}^2 - ${a}^2 = ${c * c - a * a}`, `b = \\sqrt{${c * c - a * a}} = ${b}`],
    };
  }
  return {
    topic: 'Pythagorean theorem',
    prompt: `A right triangle has legs $${a}$ and $${b}$. How long is the hypotenuse?`,
    ...buildChoices(rng, c, [a + b, a * a + b * b, b - a + c / 2, Math.max(a, b) + 1], num),
    steps: [`c^2 = a^2 + b^2 = ${a * a} + ${b * b} = ${c * c}`, `c = \\sqrt{${c * c}} = ${c}`],
    tip: 'Square, add, then take the root. Don’t just add the legs.',
  };
};

const angles: Template = (rng) => {
  const kind = rng.pick(['triangle', 'supp', 'comp'] as const);
  if (kind === 'triangle') {
    const a = rng.int(25, 80);
    const b = rng.int(25, 80);
    const c = 180 - a - b;
    return {
      topic: 'Angles',
      prompt: `Two angles of a triangle are $${a}^\\circ$ and $${b}^\\circ$. What is the third angle?`,
      ...buildChoices(
        rng,
        c,
        [360 - a - b, 90 - a + b / 2, a + b, Math.abs(a - b)],
        (n) => `${fmtNum(n)}^\\circ`,
      ),
      steps: [`180^\\circ - ${a}^\\circ - ${b}^\\circ = ${c}^\\circ`],
    };
  }
  const total = kind === 'supp' ? 180 : 90;
  const a = rng.int(10, total - 10);
  return {
    topic: 'Angles',
    prompt: `What angle is ${kind === 'supp' ? 'supplementary' : 'complementary'} to $${a}^\\circ$?`,
    ...buildChoices(
      rng,
      total - a,
      [(kind === 'supp' ? 90 : 180) - a, 360 - a, a],
      (n) => `${fmtNum(n)}^\\circ`,
    ),
    steps: [`${total}^\\circ - ${a}^\\circ = ${total - a}^\\circ`],
    tip: 'Supplementary sums to 180°; complementary sums to 90°.',
  };
};

export const ARITHMETIC_TEMPLATES: Template[] = [
  distance,
  travelTime,
  work,
  mixture,
  discount,
  percentChange,
  ratio,
  fuelBurn,
];
export const KNOWLEDGE_TEMPLATES: Template[] = [
  linear,
  exponentRules,
  powerValue,
  roots,
  rectangle,
  circle,
  pythagoras,
  angles,
];
export const MATH_TEMPLATES: Template[] = [...ARITHMETIC_TEMPLATES, ...KNOWLEDGE_TEMPLATES];

export function generateMathItem(seed: number): MathItem {
  const rng = createRng(seed);
  return rng.pick(MATH_TEMPLATES)(rng);
}
