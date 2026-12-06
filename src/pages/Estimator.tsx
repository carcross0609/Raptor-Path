import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useOmState, type OmManual } from '../hooks';
import {
  DEFAULT_OM_WEIGHTS,
  OM_FACTORS,
  OM_LABELS,
  omScore,
  weightsTotal,
  weightsValid,
  type OmFactor,
  type OmWeights,
} from '../lib/calc';
import { Tex } from '../components/Tex';
import { Button, Card, PageHeader, TextInput } from '../components/ui';

export const OM_DISCLAIMER =
  'AFROTC does not publish board cutoffs. This is an estimate using published weights. Confirm the current formula with Det 805.';

const FORMULA = String.raw`\text{OM} = 0.40\,P_{\text{PCSM}} + 0.25\,P_{\text{CC}} + 0.15\,P_{\text{FT}} + 0.10\,P_{\text{PFA}} + 0.10\,P_{\text{GPA}}`;

const HELP: Record<OmFactor, string> = {
  pcsm: 'PCSM score (1–99). Uses your latest logged PCSM unless you enter an estimate.',
  commander: "Commander's ranking as a percentile (100 = top).",
  fieldTraining: 'Field Training ranking as a percentile (100 = top).',
  pfa: 'Fitness score, 0–100.',
  gpa: 'GPA on a 4.0 scale, mapped to 0–100. Uses your logged cumulative GPA unless you enter one.',
};

const num = (s: string): number | null => (s.trim() === '' ? null : Number(s));

export default function Estimator() {
  const om = useOmState();
  const [manual, setManual] = useState<OmManual>(om.manual);
  const [weights, setWeights] = useState<OmWeights>(om.weights);
  const [whatIf, setWhatIf] = useState<Record<OmFactor, number>>({
    pcsm: 50,
    commander: 50,
    fieldTraining: 50,
    pfa: 50,
    gpa: 50,
  });

  // Sync once persisted values load.
  useEffect(() => {
    setManual(om.manual);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(om.manual)]);
  useEffect(() => {
    setWeights(om.weights);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(om.weights)]);

  const base: Record<OmFactor, number> = {
    pcsm: om.inputs.pcsm ?? 50,
    commander: om.inputs.commander ?? 50,
    fieldTraining: om.inputs.fieldTraining ?? 50,
    pfa: om.inputs.pfa ?? 50,
    gpa: om.inputs.gpa ?? 50,
  };
  useEffect(() => {
    setWhatIf(base);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(base)]);

  const total = weightsTotal(weights);
  const valid = weightsValid(weights);
  const current = valid ? omScore(base, weights) : null;
  const projected = valid ? omScore(whatIf, weights) : null;

  const setW = (f: OmFactor, v: string) => {
    const next = { ...weights, [f]: v === '' ? 0 : Number(v) };
    setWeights(next);
    if (weightsValid(next)) void om.setWeights(next);
  };
  const setM = (f: OmFactor, v: string) => {
    const next = { ...manual, [f]: num(v) };
    setManual(next);
    void om.setManual(next);
  };

  const leverage = OM_FACTORS.map((f) => ({
    f,
    perTen: (weights[f] / 100) * 10,
    headroom: (weights[f] / 100) * (100 - base[f]),
  })).sort((a, b) => b.headroom - a.headroom);

  return (
    <>
      <PageHeader
        title="Order of Merit estimator"
        subtitle="See how the published weights combine your numbers."
      />
      <div role="note" className="mb-4 rounded-xl border border-warn/60 bg-panel p-3 text-sm text-warn">
        {OM_DISCLAIMER}
      </div>

      <Card className="mb-4">
        <div className="overflow-x-auto text-ink">
          <Tex tex={FORMULA} display />
        </div>
        <p className="text-sm text-muted">
          Each <Tex tex="P" /> is that factor normalized to 0–100. This estimate makes no claim about
          selection odds.{' '}
          <Link to="/course/slots" className="text-accent underline">
            How slots are decided
          </Link>
        </p>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="Inputs (0–100)">
          <div className="space-y-3">
            {OM_FACTORS.map((f) => (
              <TextInput
                key={f}
                label={f === 'gpa' ? 'GPA (4.0 scale)' : OM_LABELS[f]}
                type="number"
                min={0}
                max={f === 'gpa' ? 4 : 100}
                step={f === 'gpa' ? 0.01 : 1}
                value={manual[f] ?? ''}
                placeholder={
                  f === 'pcsm' && om.loggedPcsm !== null
                    ? `Logged: ${om.loggedPcsm}`
                    : f === 'gpa' && om.loggedGpa !== null
                      ? `Logged: ${om.loggedGpa.toFixed(2)}`
                      : 'Not set (uses 50)'
                }
                hint={HELP[f]}
                onChange={(e) => setM(f, e.target.value)}
              />
            ))}
          </div>
        </Card>

        <div className="space-y-4">
          <Card title="Weighted score">
            {current !== null ? (
              <>
                <p className="font-mono text-5xl font-bold text-accent" data-testid="om-score">
                  {current.toFixed(1)}
                </p>
                {om.estimate && (
                  <p className="text-sm text-muted">
                    Range {om.estimate.low.toFixed(1)}–{om.estimate.high.toFixed(1)} (±5 on known inputs;
                    unknown inputs span 0–100)
                  </p>
                )}
              </>
            ) : (
              <p role="alert" className="text-danger">
                The weights must total 100%. They total {total}%.
              </p>
            )}
          </Card>

          <Card
            title="Weights (%)"
            actions={
              <Button
                size="sm"
                onClick={() => {
                  setWeights(DEFAULT_OM_WEIGHTS);
                  void om.setWeights(DEFAULT_OM_WEIGHTS);
                }}
              >
                Reset 40/25/15/10/10
              </Button>
            }
          >
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
              {OM_FACTORS.map((f) => (
                <TextInput
                  key={f}
                  label={OM_LABELS[f]}
                  type="number"
                  min={0}
                  max={100}
                  value={weights[f]}
                  onChange={(e) => setW(f, e.target.value)}
                />
              ))}
            </div>
            <p className={`mt-2 text-sm ${valid ? 'text-ok' : 'text-danger'}`} aria-live="polite">
              Total: {total}% {valid ? '✓' : '(must equal 100%)'}
            </p>
          </Card>
        </div>
      </div>

      <Card title="What-if" className="mt-4">
        <p className="mb-3 text-sm text-muted">
          Move a slider to see the new total. The table ranks factors by how many Order of Merit points the
          remaining headroom is worth.
        </p>
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="space-y-4">
            {OM_FACTORS.map((f) => (
              <div key={f}>
                <label htmlFor={`wi-${f}`} className="flex justify-between text-sm text-ink">
                  <span>{OM_LABELS[f]}</span>
                  <span className="font-mono">{whatIf[f].toFixed(0)}</span>
                </label>
                <input
                  id={`wi-${f}`}
                  type="range"
                  min={0}
                  max={100}
                  value={whatIf[f]}
                  onChange={(e) => setWhatIf({ ...whatIf, [f]: Number(e.target.value) })}
                  className="w-full accent-[rgb(var(--accent))]"
                />
              </div>
            ))}
            <p className="text-sm text-ink">
              What-if total:{' '}
              <span className="font-mono text-lg font-semibold text-accent">
                {projected?.toFixed(1) ?? '—'}
              </span>
              {projected !== null && current !== null && (
                <span className="ml-2 text-muted">
                  ({projected - current >= 0 ? '+' : ''}
                  {(projected - current).toFixed(1)})
                </span>
              )}
            </p>
            <Button size="sm" onClick={() => setWhatIf(base)}>
              Reset sliders
            </Button>
          </div>
          <table className="w-full text-left text-sm">
            <caption className="sr-only">Which factor raises the total most</caption>
            <thead className="border-b border-line text-xs uppercase text-muted">
              <tr>
                <th scope="col" className="py-2">
                  Factor
                </th>
                <th scope="col" className="py-2">
                  +10 points adds
                </th>
                <th scope="col" className="py-2">
                  Headroom worth
                </th>
              </tr>
            </thead>
            <tbody>
              {leverage.map((l, i) => (
                <tr key={l.f} className="border-b border-line/60">
                  <td className="py-2 text-ink">
                    {i === 0 && (
                      <span className="mr-1 text-accent" aria-label="biggest lever">
                        ★
                      </span>
                    )}
                    {OM_LABELS[l.f]}
                  </td>
                  <td className="py-2 font-mono text-ink">+{l.perTen.toFixed(1)}</td>
                  <td className="py-2 font-mono text-ink">{l.headroom.toFixed(1)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs text-muted">
          "Per unit of effort" is your call: 10 PCSM points (via AFOQT retakes and flight hours) is worth 4 OM
          points, while 10 GPA points (about 0.4 GPA) is worth 1.
        </p>
      </Card>
    </>
  );
}
