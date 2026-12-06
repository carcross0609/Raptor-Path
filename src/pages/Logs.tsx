import { useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { db } from '../db';
import { useSettings } from '../hooks';
import {
  AFOQT_COMPOSITES,
  AFOQT_MINIMUMS,
  COMPOSITE_LABELS,
  cumulativeGpa,
  flightTotals,
  formatClock,
  minimumFlags,
  nextRetestDate,
  pacePerMileSeconds,
  parseClock,
  pcsmEligibleHours,
  superScore,
  waistToHeight,
} from '../lib/calc';
import { formatDate, weekStartISO } from '../lib/dates';
import { downloadBlob, toCsv } from '../lib/backup';
import { SIM_SYLLABUS, SYLLABUS_LABEL } from '../content/study';
import { RecordEditor, type FieldDef } from '../components/RecordEditor';
import {
  Badge,
  Button,
  Card,
  ChartFrame,
  EmptyState,
  PageHeader,
  ProgressBar,
  Stat,
  TabPanel,
  Tabs,
  TextInput,
} from '../components/ui';
import { useChartColors } from '../components/chartColors';
import type {
  AfoqtAttempt,
  FitnessTest,
  Flight,
  GradeTerm,
  LeadershipEntry,
  PcsmRecord,
  SimSession,
  TbasAttempt,
  Workout,
} from '../types';

type Tab = 'flights' | 'sims' | 'fitness' | 'workouts' | 'academics' | 'leadership' | 'scores';
const TABS: { id: Tab; label: string }[] = [
  { id: 'flights', label: 'Flights' },
  { id: 'sims', label: 'Sim sessions' },
  { id: 'fitness', label: 'Fitness tests' },
  { id: 'workouts', label: 'Workouts' },
  { id: 'academics', label: 'Academics' },
  { id: 'leadership', label: 'Leadership' },
  { id: 'scores', label: 'Test scores' },
];

const GRADE_OPTIONS = [1, 2, 3, 4, 5].map((g) => ({ value: String(g), label: String(g) }));

export default function Logs() {
  const [tab, setTab] = useState<Tab>(() => {
    const h = typeof window !== 'undefined' ? window.location.hash.slice(1) : '';
    return (TABS.find((t) => t.id === h)?.id ?? 'flights') as Tab;
  });
  const change = (t: Tab) => {
    setTab(t);
    history.replaceState(null, '', `#${t}`);
  };
  return (
    <>
      <PageHeader title="Logbooks" subtitle="Everything you log stays on this device." />
      <Tabs label="Logbook sections" tabs={TABS} value={tab} onChange={change} />
      <TabPanel id={tab}>
        {tab === 'flights' && <Flights />}
        {tab === 'sims' && <Sims />}
        {tab === 'fitness' && <Fitness />}
        {tab === 'workouts' && <Workouts />}
        {tab === 'academics' && <Academics />}
        {tab === 'leadership' && <Leadership />}
        {tab === 'scores' && <Scores />}
      </TabPanel>
    </>
  );
}

const axis = (c: ReturnType<typeof useChartColors>) => ({
  stroke: c.muted,
  tick: { fill: c.muted, fontSize: 12 },
});

/* ---------------- Flights ---------------- */

const FLIGHT_FIELDS: FieldDef[] = [
  { key: 'date', label: 'Date', type: 'date', required: true },
  { key: 'aircraft', label: 'Aircraft', type: 'text', required: true, hint: "e.g. 'C172S N12345'" },
  {
    key: 'role',
    label: 'Role',
    type: 'select',
    options: [
      { value: 'dual', label: 'Dual' },
      { value: 'solo', label: 'Solo' },
      { value: 'pic', label: 'PIC' },
    ],
  },
  { key: 'instructorName', label: 'Instructor', type: 'text' },
  { key: 'totalHours', label: 'Total hours', type: 'number', required: true, min: 0.1, max: 24, step: 0.1 },
  { key: 'dayLandings', label: 'Day landings', type: 'number', min: 0, step: 1 },
  { key: 'nightHours', label: 'Night hours', type: 'number', min: 0, step: 0.1 },
  { key: 'crossCountryHours', label: 'Cross-country hours', type: 'number', min: 0, step: 0.1 },
  { key: 'simulatedInstrumentHours', label: 'Simulated instrument hours', type: 'number', min: 0, step: 0.1 },
  { key: 'lessonTopic', label: 'Lesson topic', type: 'text' },
  {
    key: 'selfGrade',
    label: 'Self-grade (1–5)',
    type: 'select',
    numeric: true,
    options: [{ value: '', label: '—' }, ...GRADE_OPTIONS],
  },
  { key: 'fixNextTime', label: 'Fix next time', type: 'textarea' },
];

function Flights() {
  const flights = useLiveQuery(() => db.flights.toArray(), []);
  const [settings] = useSettings();
  const t = flightTotals(flights ?? []);
  const eligible = pcsmEligibleHours(t.total, settings.pcsmFlightHourCap);
  const exportCsv = () => {
    const cols = [
      'date',
      'aircraft',
      'role',
      'instructorName',
      'totalHours',
      'dayLandings',
      'nightHours',
      'crossCountryHours',
      'simulatedInstrumentHours',
      'lessonTopic',
      'selfGrade',
      'fixNextTime',
    ];
    const rows = [...(flights ?? [])].sort((a, b) => a.date.localeCompare(b.date)) as unknown as Record<
      string,
      unknown
    >[];
    downloadBlob('raptor-path-flight-log.csv', new Blob([toCsv(rows, cols)], { type: 'text/csv' }));
  };
  return (
    <div className="space-y-4">
      <Card
        title="Totals"
        actions={
          <Button size="sm" onClick={exportCsv} disabled={!flights?.length}>
            Export CSV
          </Button>
        }
      >
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
          <Stat label="Total" value={<span data-testid="total-hours">{t.total.toFixed(1)}</span>} />
          <Stat label="Dual" value={t.dual.toFixed(1)} />
          <Stat label="Solo" value={t.solo.toFixed(1)} />
          <Stat label="PIC" value={t.pic.toFixed(1)} />
          <Stat label="Cross-country" value={t.crossCountry.toFixed(1)} />
          <Stat label="Night" value={t.night.toFixed(1)} />
          <Stat label="Sim. instrument" value={t.simulatedInstrument.toFixed(1)} />
        </div>
        <div className="mt-4">
          <div className="mb-1 flex justify-between text-sm">
            <span className="font-medium text-ink">PCSM-eligible hours</span>
            <span className="font-mono text-ink" data-testid="pcsm-eligible">
              {eligible.toFixed(1)} / {settings.pcsmFlightHourCap}
            </span>
          </div>
          <ProgressBar
            value={eligible}
            max={settings.pcsmFlightHourCap}
            label="PCSM-eligible hours toward the cap"
            tone={eligible >= settings.pcsmFlightHourCap ? 'ok' : 'accent'}
          />
          <p className="mt-2 text-xs text-muted">
            Only real aircraft time counts; simulator time doesn't. Since 2021 PCSM credits the first 60
            hours, but a 2026 prep guide says the current manual caps credit at 41. Confirm with Det 805 and
            set the cap in Settings.
          </p>
        </div>
      </Card>
      <RecordEditor<Flight>
        title="Flight log"
        table={db.flights}
        rows={flights}
        fields={FLIGHT_FIELDS}
        defaults={() => ({ role: 'dual' })}
        idPrefix="flt"
        addLabel="Log a flight"
        emptyText="No flights logged yet."
        columns={[
          { label: 'Date', render: (f) => formatDate(f.date) },
          { label: 'Aircraft', render: (f) => f.aircraft },
          { label: 'Role', render: (f) => f.role.toUpperCase() },
          { label: 'Hours', render: (f) => f.totalHours.toFixed(1), className: 'font-mono' },
          { label: 'Lesson', render: (f) => f.lessonTopic ?? '—' },
          { label: 'Grade', render: (f) => f.selfGrade ?? '—' },
        ]}
      />
    </div>
  );
}

/* ---------------- Sims ---------------- */

const SIM_FIELDS: FieldDef[] = [
  { key: 'date', label: 'Date', type: 'date', required: true },
  { key: 'platform', label: 'Platform', type: 'text', required: true, hint: 'DCS, MSFS, X-Plane…' },
  { key: 'aircraft', label: 'Aircraft', type: 'text', required: true },
  {
    key: 'syllabusBlock',
    label: 'Syllabus block',
    type: 'select',
    options: SIM_SYLLABUS.map((s) => ({ value: s.block, label: s.title })),
  },
  { key: 'minutes', label: 'Minutes', type: 'number', required: true, min: 1, step: 1 },
  {
    key: 'grade',
    label: 'Grade (1–5)',
    type: 'select',
    numeric: true,
    required: true,
    options: GRADE_OPTIONS,
  },
  { key: 'fixNextTime', label: 'Fix next time (one line)', type: 'text', required: true },
];

function Sims() {
  const sims = useLiveQuery(() => db.sims.toArray(), []);
  const c = useChartColors();
  const byBlock = SIM_SYLLABUS.map((s) => ({
    name: s.title,
    minutes: (sims ?? []).filter((x) => x.syllabusBlock === s.block).reduce((n, x) => n + x.minutes, 0),
  }));
  const trend = [...(sims ?? [])]
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((s) => ({ date: s.date.slice(5), grade: s.grade }));
  return (
    <div className="space-y-4">
      {sims && sims.length > 0 && (
        <div className="grid gap-4 lg:grid-cols-2">
          <Card title="Minutes per syllabus block">
            <ChartFrame
              label="Bar chart of sim minutes per syllabus block"
              summary={byBlock.map((b) => `${b.name} ${b.minutes} min`).join(', ')}
            >
              <ResponsiveContainer>
                <BarChart data={byBlock}>
                  <CartesianGrid stroke={c.line} strokeDasharray="3 3" />
                  <XAxis dataKey="name" {...axis(c)} interval={0} angle={-20} textAnchor="end" height={50} />
                  <YAxis {...axis(c)} />
                  <Tooltip
                    contentStyle={{ background: c.panel, border: `1px solid ${c.line}`, color: c.ink }}
                  />
                  <Bar dataKey="minutes" fill={c.accent} />
                </BarChart>
              </ResponsiveContainer>
            </ChartFrame>
          </Card>
          <Card title="Grade trend">
            <ChartFrame
              label="Line chart of sim session grades over time"
              summary={`${trend.length} sessions, latest grade ${trend[trend.length - 1]?.grade ?? 'none'}`}
            >
              <ResponsiveContainer>
                <LineChart data={trend}>
                  <CartesianGrid stroke={c.line} strokeDasharray="3 3" />
                  <XAxis dataKey="date" {...axis(c)} />
                  <YAxis domain={[1, 5]} ticks={[1, 2, 3, 4, 5]} {...axis(c)} />
                  <Tooltip
                    contentStyle={{ background: c.panel, border: `1px solid ${c.line}`, color: c.ink }}
                  />
                  <Line type="monotone" dataKey="grade" stroke={c.accent} strokeWidth={2} dot />
                </LineChart>
              </ResponsiveContainer>
            </ChartFrame>
          </Card>
        </div>
      )}
      <RecordEditor<SimSession>
        title="Sim sessions"
        table={db.sims}
        rows={sims}
        fields={SIM_FIELDS}
        defaults={() => ({ syllabusBlock: 'precision', grade: 3 })}
        idPrefix="sim"
        addLabel="Log a sim session"
        emptyText="No sim sessions yet. Sim time doesn't count toward PCSM, but it builds habits."
        columns={[
          { label: 'Date', render: (s) => formatDate(s.date) },
          { label: 'Platform', render: (s) => `${s.platform} · ${s.aircraft}` },
          { label: 'Block', render: (s) => SYLLABUS_LABEL[s.syllabusBlock] },
          { label: 'Min', render: (s) => s.minutes, className: 'font-mono' },
          { label: 'Grade', render: (s) => s.grade },
          { label: 'Fix next time', render: (s) => s.fixNextTime },
        ]}
      />
    </div>
  );
}

/* ---------------- Fitness ---------------- */

const FITNESS_FIELDS: FieldDef[] = [
  { key: 'date', label: 'Date', type: 'date', required: true },
  { key: 'official', label: 'Official test', type: 'checkbox', hint: 'Official' },
  {
    key: 'cardioType',
    label: 'Cardio',
    type: 'select',
    options: [
      { value: 'run2mi', label: '2-mile run' },
      { value: 'hamr', label: '20 m HAMR' },
    ],
  },
  { key: 'run2miSeconds', label: '2-mile time', type: 'clock', showIf: (f) => f.cardioType === 'run2mi' },
  {
    key: 'hamrShuttles',
    label: 'HAMR shuttles',
    type: 'number',
    min: 0,
    step: 1,
    showIf: (f) => f.cardioType === 'hamr',
  },
  {
    key: 'strengthType',
    label: 'Strength',
    type: 'select',
    options: [
      { value: 'pushups1min', label: '1-min push-ups' },
      { value: 'hrPushups2min', label: '2-min hand-release push-ups' },
    ],
  },
  { key: 'strengthReps', label: 'Strength reps', type: 'number', min: 0, step: 1 },
  {
    key: 'coreType',
    label: 'Core',
    type: 'select',
    options: [
      { value: 'situps1min', label: '1-min sit-ups' },
      { value: 'reverseCrunch2min', label: '2-min reverse crunches' },
      { value: 'plankSeconds', label: 'Forearm plank' },
    ],
  },
  {
    key: 'coreReps',
    label: 'Core reps',
    type: 'number',
    min: 0,
    step: 1,
    showIf: (f) => f.coreType !== 'plankSeconds',
  },
  { key: 'plankSeconds', label: 'Plank time', type: 'clock', showIf: (f) => f.coreType === 'plankSeconds' },
  { key: 'waistInches', label: 'Waist (in)', type: 'number', min: 10, max: 80, step: 0.25 },
  { key: 'heightInches', label: 'Height (in)', type: 'number', min: 40, max: 96, step: 0.25 },
];

function Fitness() {
  const tests = useLiveQuery(() => db.fitness.toArray(), []);
  const [settings, update] = useSettings();
  const c = useChartColors();
  const [goal, setGoal] = useState(formatClock(settings.twoMileGoalSeconds));
  const runs = [...(tests ?? [])]
    .filter((t) => t.cardioType === 'run2mi' && t.run2miSeconds)
    .sort((a, b) => a.date.localeCompare(b.date));
  const data = runs.map((r) => ({ date: r.date.slice(2), seconds: r.run2miSeconds }));
  const saveGoal = () => {
    const s = parseClock(goal);
    if (s) void update({ twoMileGoalSeconds: s });
  };
  return (
    <div className="space-y-4">
      <Card title="2-mile times">
        <div className="mb-3 flex flex-wrap items-end gap-2">
          <TextInput
            label="Goal time (mm:ss)"
            value={goal}
            onChange={(e) => setGoal(e.target.value)}
            className="w-36"
          />
          <Button size="sm" onClick={saveGoal}>
            Set goal
          </Button>
        </div>
        {data.length === 0 ? (
          <EmptyState title="No 2-mile runs logged yet." />
        ) : (
          <ChartFrame
            label="Line chart of 2-mile run times"
            summary={`Latest ${formatClock(runs[runs.length - 1].run2miSeconds)}, goal ${formatClock(settings.twoMileGoalSeconds)}`}
          >
            <ResponsiveContainer>
              <LineChart data={data}>
                <CartesianGrid stroke={c.line} strokeDasharray="3 3" />
                <XAxis dataKey="date" {...axis(c)} />
                <YAxis
                  reversed
                  domain={['dataMin - 30', 'dataMax + 30']}
                  tickFormatter={(v: number) => formatClock(v)}
                  {...axis(c)}
                  width={50}
                />
                <Tooltip
                  formatter={(v: number) => formatClock(v)}
                  contentStyle={{ background: c.panel, border: `1px solid ${c.line}`, color: c.ink }}
                />
                {settings.twoMileGoalSeconds && (
                  <ReferenceLine
                    y={settings.twoMileGoalSeconds}
                    stroke={c.ok}
                    strokeDasharray="6 4"
                    label={{ value: 'Goal', fill: c.ok, position: 'insideTopRight' }}
                  />
                )}
                <Line
                  type="monotone"
                  dataKey="seconds"
                  name="2-mile time"
                  stroke={c.accent}
                  strokeWidth={2}
                  dot
                />
              </LineChart>
            </ResponsiveContainer>
          </ChartFrame>
        )}
        <p className="mt-2 text-xs text-muted">Faster is higher on the chart.</p>
      </Card>
      <RecordEditor<FitnessTest>
        title="Fitness tests"
        table={db.fitness}
        rows={tests}
        fields={FITNESS_FIELDS}
        defaults={() => ({
          official: false,
          cardioType: 'run2mi',
          strengthType: 'pushups1min',
          coreType: 'situps1min',
        })}
        idPrefix="fit"
        addLabel="Log a test"
        emptyText="No fitness tests yet. Time a 2-mile baseline."
        columns={[
          { label: 'Date', render: (t) => formatDate(t.date) },
          {
            label: 'Type',
            render: (t) => (t.official ? <Badge tone="accent">Official</Badge> : <Badge>Practice</Badge>),
          },
          {
            label: 'Cardio',
            render: (t) =>
              t.cardioType === 'run2mi' ? formatClock(t.run2miSeconds) : `${t.hamrShuttles ?? '—'} shuttles`,
            className: 'font-mono',
          },
          {
            label: 'Pace/mi',
            render: (t) => (t.run2miSeconds ? formatClock(pacePerMileSeconds(t.run2miSeconds)) : '—'),
            className: 'font-mono',
          },
          { label: 'Strength', render: (t) => t.strengthReps ?? '—' },
          {
            label: 'Core',
            render: (t) =>
              t.coreType === 'plankSeconds' ? formatClock(t.plankSeconds) : (t.coreReps ?? '—'),
          },
          {
            label: 'Waist/height',
            render: (t) => waistToHeight(t.waistInches, t.heightInches)?.toFixed(3) ?? '—',
            className: 'font-mono',
          },
        ]}
      />
    </div>
  );
}

/* ---------------- Workouts ---------------- */

const WORKOUT_TYPES = ['interval', 'tempo', 'easy', 'strength', 'testPractice', 'other'] as const;
const WORKOUT_LABEL: Record<(typeof WORKOUT_TYPES)[number], string> = {
  interval: 'Interval',
  tempo: 'Tempo',
  easy: 'Easy',
  strength: 'Strength',
  testPractice: 'Test practice',
  other: 'Other',
};

function Workouts() {
  const workouts = useLiveQuery(() => db.workouts.toArray(), []);
  const c = useChartColors();
  const weeks = useMemo(() => {
    const map = new Map<string, Record<string, number>>();
    for (const w of workouts ?? []) {
      const k = weekStartISO(w.date);
      const row = map.get(k) ?? { miles: 0 };
      row.miles = Math.round(((row.miles ?? 0) + (w.distanceMi ?? 0)) * 10) / 10;
      row[w.type] = (row[w.type] ?? 0) + w.minutes;
      map.set(k, row);
    }
    return [...map.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-12)
      .map(([week, r]) => ({ ...r, week: week.slice(5), miles: r.miles ?? 0 }));
  }, [workouts]);
  return (
    <div className="space-y-4">
      {weeks.length > 0 && (
        <div className="grid gap-4 lg:grid-cols-2">
          <Card title="Weekly mileage">
            <ChartFrame
              label="Bar chart of miles per week"
              summary={weeks.map((w) => `${w.week}: ${w.miles} mi`).join(', ')}
            >
              <ResponsiveContainer>
                <BarChart data={weeks}>
                  <CartesianGrid stroke={c.line} strokeDasharray="3 3" />
                  <XAxis dataKey="week" {...axis(c)} />
                  <YAxis {...axis(c)} />
                  <Tooltip
                    contentStyle={{ background: c.panel, border: `1px solid ${c.line}`, color: c.ink }}
                  />
                  <Bar dataKey="miles" fill={c.accent} name="Miles" />
                </BarChart>
              </ResponsiveContainer>
            </ChartFrame>
          </Card>
          <Card title="Minutes by type, per week">
            <ChartFrame label="Stacked bar chart of workout minutes by type per week">
              <ResponsiveContainer>
                <BarChart data={weeks}>
                  <CartesianGrid stroke={c.line} strokeDasharray="3 3" />
                  <XAxis dataKey="week" {...axis(c)} />
                  <YAxis {...axis(c)} />
                  <Tooltip
                    contentStyle={{ background: c.panel, border: `1px solid ${c.line}`, color: c.ink }}
                  />
                  <Legend wrapperStyle={{ color: c.muted, fontSize: 12 }} />
                  {WORKOUT_TYPES.map((t, i) => (
                    <Bar
                      key={t}
                      dataKey={t}
                      stackId="m"
                      name={WORKOUT_LABEL[t]}
                      fill={c.series[i % c.series.length]}
                    />
                  ))}
                </BarChart>
              </ResponsiveContainer>
            </ChartFrame>
          </Card>
        </div>
      )}
      <RecordEditor<Workout>
        title="Workouts"
        table={db.workouts}
        rows={workouts}
        fields={[
          { key: 'date', label: 'Date', type: 'date', required: true },
          {
            key: 'type',
            label: 'Type',
            type: 'select',
            options: WORKOUT_TYPES.map((t) => ({ value: t, label: WORKOUT_LABEL[t] })),
          },
          { key: 'minutes', label: 'Minutes', type: 'number', required: true, min: 1, step: 1 },
          { key: 'distanceMi', label: 'Distance (mi)', type: 'number', min: 0, step: 0.01 },
          { key: 'notes', label: 'Notes', type: 'textarea' },
        ]}
        defaults={() => ({ type: 'easy' })}
        idPrefix="wo"
        addLabel="Log a workout"
        emptyText="No workouts logged yet."
        columns={[
          { label: 'Date', render: (w) => formatDate(w.date) },
          { label: 'Type', render: (w) => WORKOUT_LABEL[w.type] },
          { label: 'Minutes', render: (w) => w.minutes, className: 'font-mono' },
          { label: 'Miles', render: (w) => w.distanceMi ?? '—', className: 'font-mono' },
          { label: 'Notes', render: (w) => w.notes ?? '' },
        ]}
      />
    </div>
  );
}

/* ---------------- Academics ---------------- */

function Academics() {
  const grades = useLiveQuery(() => db.grades.toArray(), []);
  const gpa = cumulativeGpa(grades ?? []);
  const hours = (grades ?? []).reduce((n, g) => n + g.creditHours, 0);
  return (
    <div className="space-y-4">
      <Card title="Cumulative GPA">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <Stat
            label="Cumulative GPA"
            value={gpa?.toFixed(3) ?? '—'}
            sub="Credit-hour weighted"
            tone={gpa !== null && gpa < 3.0 ? 'warn' : undefined}
          />
          <Stat label="Credit hours" value={hours} />
          <Stat label="Terms" value={grades?.length ?? 0} />
        </div>
      </Card>
      <RecordEditor<GradeTerm & { date?: string }>
        title="Terms"
        table={db.grades as never}
        rows={grades}
        fields={[
          { key: 'term', label: 'Term', type: 'text', required: true, hint: 'e.g. Fall 2027' },
          { key: 'gpaTerm', label: 'Term GPA', type: 'number', required: true, min: 0, max: 4, step: 0.01 },
          { key: 'creditHours', label: 'Credit hours', type: 'number', required: true, min: 0, step: 0.5 },
        ]}
        defaults={() => ({})}
        idPrefix="term"
        addLabel="Add a term"
        emptyText="No terms yet. Add each term's GPA and credit hours."
        columns={[
          { label: 'Term', render: (g) => g.term },
          { label: 'GPA', render: (g) => g.gpaTerm.toFixed(2), className: 'font-mono' },
          { label: 'Hours', render: (g) => g.creditHours, className: 'font-mono' },
        ]}
      />
    </div>
  );
}

/* ---------------- Leadership ---------------- */

function Leadership() {
  const entries = useLiveQuery(() => db.leadership.toArray(), []);
  return (
    <RecordEditor<LeadershipEntry>
      title="Leadership journal"
      table={db.leadership}
      rows={entries}
      fields={[
        { key: 'date', label: 'Date', type: 'date', required: true },
        { key: 'role', label: 'Role', type: 'text', required: true },
        { key: 'whatIDid', label: 'What I did', type: 'textarea', required: true },
        { key: 'feedback', label: 'Feedback I got', type: 'textarea' },
      ]}
      defaults={() => ({})}
      idPrefix="lead"
      addLabel="Add entry"
      emptyText="No entries yet. Specific stories here become material for commander's-ranking conversations and interviews."
      columns={[
        { label: 'Date', render: (e) => formatDate(e.date) },
        { label: 'Role', render: (e) => e.role },
        { label: 'What I did', render: (e) => e.whatIDid },
        { label: 'Feedback', render: (e) => e.feedback ?? '—' },
      ]}
    />
  );
}

/* ---------------- Scores ---------------- */

const pct = (label: string, key: string): FieldDef => ({
  key,
  label,
  type: 'number',
  min: 1,
  max: 99,
  step: 1,
});

function Scores() {
  const afoqt = useLiveQuery(() => db.afoqt.toArray(), []);
  const tbas = useLiveQuery(() => db.tbas.toArray(), []);
  const pcsm = useLiveQuery(() => db.pcsm.toArray(), []);
  const [settings, update] = useSettings();
  const best = superScore(afoqt ?? []);
  const flags = minimumFlags(best);
  const retest = nextRetestDate(afoqt ?? [], settings.retestWaitDays);
  return (
    <div className="space-y-4">
      <Card title="AFOQT super-score (official attempts only)">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {AFOQT_COMPOSITES.map((c) => {
            const min = AFOQT_MINIMUMS[c];
            const v = best[c];
            const low = v !== undefined && min !== undefined && v < min;
            return (
              <Stat
                key={c}
                label={COMPOSITE_LABELS[c]}
                value={v ?? '—'}
                sub={min ? `Minimum ${min}` : undefined}
                tone={low ? 'danger' : undefined}
              />
            );
          })}
        </div>
        {flags.length > 0 && (
          <p role="alert" className="mt-3 text-sm text-danger">
            Below the minimum to compete:{' '}
            {flags.map((f) => `${COMPOSITE_LABELS[f.composite]} ${f.value} (min ${f.minimum})`).join(', ')}.
          </p>
        )}
        <div className="mt-3 flex flex-wrap items-end gap-3 text-sm">
          <p className="text-ink">
            Next retest: <strong>{retest ? formatDate(retest) : 'after your first official attempt'}</strong>{' '}
            <span className="text-muted">(confirm with Det 805)</span>
          </p>
          <TextInput
            label="Wait between attempts (days)"
            type="number"
            min={0}
            className="w-48"
            value={settings.retestWaitDays}
            onChange={(e) =>
              e.target.value && void update({ retestWaitDays: Math.max(0, Number(e.target.value)) })
            }
          />
        </div>
      </Card>
      <RecordEditor<AfoqtAttempt>
        title="AFOQT attempts"
        table={db.afoqt}
        rows={afoqt}
        fields={[
          { key: 'date', label: 'Date', type: 'date', required: true },
          {
            key: 'official',
            label: 'Official test',
            type: 'checkbox',
            hint: 'Official (not a practice test)',
          },
          pct('Pilot', 'pilot'),
          pct('CSO/Nav', 'csoNav'),
          pct('ABM', 'abm'),
          pct('Academic Aptitude', 'academicAptitude'),
          pct('Verbal', 'verbal'),
          pct('Quantitative', 'quantitative'),
          { key: 'notes', label: 'Notes', type: 'textarea' },
        ]}
        defaults={() => ({ official: false })}
        idPrefix="afoqt"
        addLabel="Add attempt"
        emptyText="No AFOQT attempts yet."
        columns={[
          { label: 'Date', render: (a) => formatDate(a.date) },
          {
            label: 'Type',
            render: (a) => (a.official ? <Badge tone="accent">Official</Badge> : <Badge>Practice</Badge>),
          },
          ...AFOQT_COMPOSITES.map((c) => ({
            label: COMPOSITE_LABELS[c],
            className: 'font-mono',
            render: (a: AfoqtAttempt) => {
              const v = a[c];
              const min = AFOQT_MINIMUMS[c];
              return (
                <span className={v !== undefined && min !== undefined && v < min ? 'text-danger' : ''}>
                  {v ?? '—'}
                </span>
              );
            },
          })),
        ]}
      />
      <div className="grid gap-4 lg:grid-cols-2">
        <RecordEditor<TbasAttempt>
          title="TBAS"
          table={db.tbas}
          rows={tbas}
          fields={[
            { key: 'date', label: 'Date', type: 'date', required: true },
            { key: 'score', label: 'Score', type: 'number', min: 0, step: 1 },
            { key: 'notes', label: 'Notes', type: 'textarea' },
          ]}
          defaults={() => ({})}
          idPrefix="tbas"
          addLabel="Add"
          emptyText="No TBAS attempts yet."
          columns={[
            { label: 'Date', render: (t) => formatDate(t.date) },
            { label: 'Score', render: (t) => t.score ?? '—', className: 'font-mono' },
          ]}
        />
        <RecordEditor<PcsmRecord>
          title="PCSM (as reported)"
          table={db.pcsm}
          rows={pcsm}
          fields={[
            { key: 'date', label: 'Date', type: 'date', required: true },
            { key: 'score', label: 'PCSM score', type: 'number', required: true, min: 1, max: 99, step: 1 },
            { key: 'notes', label: 'Notes', type: 'textarea' },
          ]}
          defaults={() => ({})}
          idPrefix="pcsm"
          addLabel="Add"
          emptyText="No PCSM reported yet."
          columns={[
            { label: 'Date', render: (p) => formatDate(p.date) },
            { label: 'Score', render: (p) => p.score, className: 'font-mono' },
          ]}
        />
      </div>
    </div>
  );
}
