import type { Milestone, Phase } from '../types';

export const PHASES: { id: Phase; label: string; start: string; end: string; color: string }[] = [
  { id: 'senior', label: 'HS senior year', start: '2026-12-01', end: '2027-05-31', color: '#0891b2' },
  { id: 'summer2027', label: 'Summer 2027', start: '2027-06-01', end: '2027-08-22', color: '#0d9488' },
  { id: 'freshman', label: 'Freshman', start: '2027-08-23', end: '2028-05-15', color: '#2563eb' },
  { id: 'sophomore', label: 'Sophomore', start: '2028-08-21', end: '2029-05-15', color: '#4f46e5' },
  { id: 'fieldTraining', label: 'Field Training', start: '2029-05-16', end: '2029-08-20', color: '#b45309' },
  { id: 'junior', label: 'Junior', start: '2029-08-21', end: '2030-05-15', color: '#7c3aed' },
  { id: 'senior-college', label: 'College senior', start: '2030-08-20', end: '2031-05-31', color: '#9333ea' },
  {
    id: 'postCommission',
    label: 'After commissioning',
    start: '2031-06-01',
    end: '2034-06-30',
    color: '#475569',
  },
];

export const PHASE_LABEL: Record<Phase, string> = Object.fromEntries(
  PHASES.map((p) => [p.id, p.label]),
) as Record<Phase, string>;

type Seed = Omit<Milestone, 'done'>;

const seeds: Seed[] = [
  // Senior year (2026–27)
  {
    id: 'hs-hssp-apply',
    phase: 'senior',
    title: 'Submit HSSP initial application',
    dueDate: '2026-12-11',
    critical: true,
    sourceIds: ['hssp-board2', 'hssp-window'],
  },
  {
    id: 'hs-hssp-docs',
    phase: 'senior',
    title: 'Submit missing HSSP documents and scores',
    dueDate: '2026-12-22',
    critical: true,
    sourceIds: ['hssp-board2', 'hssp-minimums'],
  },
  {
    id: 'hs-hssp-interview',
    phase: 'senior',
    title: 'Complete HSSP interview',
    dueDate: '2027-03-05',
    critical: true,
    sourceIds: ['hssp-board2', 'hssp-letters'],
  },
  {
    id: 'hs-hssp-results',
    phase: 'senior',
    title: 'HSSP results expected',
    targetDate: '2027-04-02',
    sourceIds: ['hssp-board2'],
  },
  {
    id: 'hs-hssp-accept',
    phase: 'senior',
    title: 'Accept scholarship offer if awarded',
    dueDate: '2027-05-31',
    critical: true,
    sourceIds: ['hssp-board2', 'hssp-types'],
  },
  {
    id: 'hs-confirm-tamu',
    phase: 'senior',
    title: 'Confirm A&M admission, Corps of Cadets and Air Force ROTC enrollment',
    targetDate: '2027-05-01',
    sourceIds: ['det805-size'],
  },
  {
    id: 'hs-email-det805',
    phase: 'senior',
    title: 'Email Det 805 recruiting',
    targetDate: '2026-12-15',
    sourceIds: ['det805-contact'],
  },
  {
    id: 'hs-faa-knowledge',
    phase: 'senior',
    title: 'Pass FAA private pilot knowledge test',
    targetDate: '2027-03-31',
  },
  { id: 'hs-first-solo', phase: 'senior', title: 'First solo', targetDate: '2027-04-30' },
  {
    id: 'hs-eye-exam',
    phase: 'senior',
    title: 'Full eye exam with color vision and depth perception',
    targetDate: '2027-01-31',
    sourceIds: ['med-5pct'],
  },
  {
    id: 'hs-med-records',
    phase: 'senior',
    title: 'Gather medical records (sports injuries, surgeries, any concussions)',
    targetDate: '2027-02-28',
    sourceIds: ['med-screens'],
  },
  {
    id: 'hs-2mi-baseline',
    phase: 'senior',
    title: 'Time a 2-mile baseline',
    targetDate: '2026-12-20',
    sourceIds: ['hssp-fitness'],
  },
  {
    id: 'hs-afoqt-materials',
    phase: 'senior',
    title: 'Download official AFOQT pamphlet and OATTS',
    targetDate: '2026-12-31',
    sourceIds: ['afoqt-official-prep'],
  },

  // Summer 2027
  { id: 'su-ppl', phase: 'summer2027', title: 'Private pilot license', targetDate: '2027-08-01' },
  {
    id: 'su-afoqt-plan',
    phase: 'summer2027',
    title: 'Complete 12-week AFOQT study plan',
    targetDate: '2027-08-20',
    sourceIds: ['afoqt-subtests'],
  },
  {
    id: 'su-af-basics',
    phase: 'summer2027',
    title: 'Learn Air Force ranks, structure and core values',
    targetDate: '2027-08-15',
  },

  // Freshman (2027–28)
  {
    id: 'fr-afoqt-1',
    phase: 'freshman',
    title: 'First official AFOQT attempt',
    targetDate: '2027-11-15',
    sourceIds: ['afoqt-superscore'],
  },
  {
    id: 'fr-gpa',
    phase: 'freshman',
    title: 'GPA 3.5+ for the year',
    targetDate: '2028-05-10',
    sourceIds: ['rated-om-weights'],
  },
  {
    id: 'fr-pfa',
    phase: 'freshman',
    title: 'Top PFA score each semester',
    targetDate: '2028-04-30',
    sourceIds: ['pfa-2026'],
  },
  {
    id: 'fr-measure',
    phase: 'freshman',
    title: 'Measure sitting height, buttock-to-knee length and arm reach',
    targetDate: '2028-02-01',
    sourceIds: ['med-height'],
  },
  {
    id: 'fr-meng',
    phase: 'freshman',
    title: 'Settle the 4+1 MEng question with Det 805',
    targetDate: '2028-04-15',
  },

  // Sophomore (2028–29)
  {
    id: 'so-tbas',
    phase: 'sophomore',
    title: 'Take TBAS',
    targetDate: '2028-10-15',
    sourceIds: ['tbas-format', 'pcsm-components'],
  },
  {
    id: 'so-afoqt-retake',
    phase: 'sophomore',
    title: 'Retake AFOQT if any composite is weak',
    targetDate: '2028-11-15',
    sourceIds: ['afoqt-superscore'],
  },
  {
    id: 'so-ft-slot',
    phase: 'sophomore',
    title: 'Earn a Field Training slot',
    targetDate: '2029-02-15',
    sourceIds: ['ft-overview'],
  },

  // Field Training (summer 2029)
  {
    id: 'ft-attend',
    phase: 'fieldTraining',
    title: 'Attend Field Training; finish near the top of the flight',
    targetDate: '2029-06-15',
    sourceIds: ['ft-overview'],
  },

  // Junior (2029–30)
  {
    id: 'jr-fc1',
    phase: 'junior',
    title: 'Flying Class I physical',
    targetDate: '2029-09-15',
    sourceIds: ['med-screens'],
  },
  {
    id: 'jr-rated-app',
    phase: 'junior',
    title: 'Submit Rated application with pilot ranked first',
    targetDate: '2029-10-15',
    sourceIds: ['rated-timing', 'rated-rank-all'],
  },
  {
    id: 'jr-rated-board',
    phase: 'junior',
    title: 'Rated Board result',
    targetDate: '2030-04-01',
    gate: true,
    sourceIds: ['rated-timing', 'rated-om-weights'],
  },

  // College senior (2030–31)
  { id: 'sc-commission', phase: 'senior-college', title: 'Commission', targetDate: '2031-05-15' },

  // After commissioning (estimates)
  {
    id: 'pc-ipt',
    phase: 'postCommission',
    title: 'Initial Pilot Training (est.)',
    targetDate: '2031-09-01',
    estimate: true,
    sourceIds: ['ipt-overview'],
  },
  {
    id: 'pc-t6',
    phase: 'postCommission',
    title: 'T-6 and track select (est.)',
    targetDate: '2032-06-01',
    estimate: true,
    sourceIds: ['track-select', 'upt-bases'],
  },
  {
    id: 'pc-fbf',
    phase: 'postCommission',
    title: 'Fighter track and F/BF (est.)',
    targetDate: '2033-01-15',
    estimate: true,
    sourceIds: ['fbf', 't7-columbus'],
  },
  {
    id: 'pc-drop',
    phase: 'postCommission',
    title: 'Drop night (est.)',
    targetDate: '2033-06-01',
    estimate: true,
    sourceIds: ['assignment-night'],
  },
  {
    id: 'pc-ftu',
    phase: 'postCommission',
    title: 'Fighter schoolhouse (est. 2033–34)',
    targetDate: '2033-10-01',
    estimate: true,
    sourceIds: ['f22-ftu', 'f22-ftu-output'],
  },
];

export const SEED_MILESTONES: Milestone[] = seeds.map((s) => ({ ...s, done: false }));
