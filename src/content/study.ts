import type { SyllabusBlock } from '../types';

export interface StudyTopic {
  id: string;
  title: string;
  subtopics: string[];
}

export const STUDY_TOPICS: StudyTopic[] = [
  {
    id: 'aero',
    title: 'Aerodynamics and energy',
    subtopics: [
      'Four forces of flight',
      'Angle of attack and stalls',
      'Lift equation in plain words',
      'Load factor and turn performance',
      'Specific energy: altitude vs. airspeed trades',
      'Corner velocity',
    ],
  },
  {
    id: 'systems',
    title: 'Aircraft systems',
    subtopics: [
      'Piston engine and mixture control',
      'Turbofan basics and afterburners',
      'Electrical and hydraulic systems',
      'Fly-by-wire and flight control laws',
      'Fuel systems and fuel planning',
    ],
  },
  {
    id: 'af',
    title: 'Air Force structure, ranks, values and history',
    subtopics: [
      'Officer and enlisted ranks',
      'Core values',
      'Major commands and numbered air forces',
      'Wing, group, squadron, flight',
      'Key moments in air power history',
    ],
  },
  {
    id: 'stealth',
    title: 'Stealth and sensors',
    subtopics: [
      'Radar basics: range, frequency, cross-section',
      'How shaping and materials reduce detection',
      'Infrared search and track',
      'Sensor fusion in 5th-generation fighters',
      'Data links',
    ],
  },
  {
    id: 'g',
    title: 'G-forces and human factors',
    subtopics: [
      'How G affects blood flow',
      'Anti-G straining maneuver',
      'G-suit function',
      'Spatial disorientation',
      'Hypoxia symptoms',
      'Fatigue and sleep',
    ],
  },
  {
    id: 'wx',
    title: 'Weather, instruments and ATC',
    subtopics: [
      'METARs and TAFs',
      'Fronts, thunderstorms and icing',
      'The six-pack instruments',
      'Airspace classes',
      'Radio phraseology',
      'IFR vs. VFR',
    ],
  },
];

export const SIM_SYLLABUS: { block: SyllabusBlock; title: string; goal: string }[] = [
  {
    block: 'precision',
    title: 'Precision',
    goal: 'Hold altitude ±50 ft and airspeed ±5 kt through turns, climbs and descents.',
  },
  {
    block: 'formation',
    title: 'Formation',
    goal: 'Hold fingertip and route positions with small, early corrections.',
  },
  {
    block: 'bfm',
    title: 'BFM',
    goal: 'Fly offensive, defensive and neutral setups; manage energy and lead/lag pursuit.',
  },
  {
    block: 'radarBvr',
    title: 'Radar/BVR basics',
    goal: 'Build the picture: search, sort, target and timeline basics.',
  },
  {
    block: 'radio',
    title: 'Radio discipline',
    goal: 'Brief, clear and correct calls; listen before you key the mic.',
  },
  {
    block: 'procedures',
    title: 'Procedures',
    goal: 'Checklists, start-up, takeoff, pattern and landing flows from memory.',
  },
  {
    block: 'instrument',
    title: 'Instrument',
    goal: 'Cross-check, holds and approaches without outside references.',
  },
  { block: 'emergency', title: 'Emergency', goal: 'Boldface-style habits: aviate, navigate, communicate.' },
];

export const SYLLABUS_LABEL: Record<SyllabusBlock, string> = Object.fromEntries(
  SIM_SYLLABUS.map((s) => [s.block, s.title]),
) as Record<SyllabusBlock, string>;
