import type { Confidence, Fact } from '../types';

export const SEED_VERIFIED_ON = '2026-12-05';
/** Deadlines and scoring rules: re-verify after 6 months. */
const SHORT = '2027-06-05';
/** Everything else: re-verify after 12 months. */
const LONG = '2027-12-05';

const HSSP_GUIDE = 'https://www.afrotc.com/wp-content/uploads/2026/06/AY27-28_HSSP-Applicant-Guide-s-.pdf';
const HSSP_TITLE = 'AFROTC AY27-28 HSSP Applicant Guide';
const DET805 = 'https://afrotc.tamu.edu/';
const YALE = 'https://afrotc.yalecollege.yale.edu/node/129';
const AFROTC_INFO = 'https://afrotc.info/during-afrotc/rated-board-pilot-selection';

/** Health guidelines were verified later than the first seed. */
export const HEALTH_VERIFIED_ON = '2026-12-08';
const HEALTH_REVERIFY = '2027-12-08';

type Seed = Omit<Fact, 'verifiedOn' | 'reverifyBy' | 'confidence'> & {
  confidence: Confidence;
  short?: boolean;
  /** Set when a fact was verified on a different day from SEED_VERIFIED_ON. */
  verified?: { on: string; reverifyBy: string };
};

const seeds: Seed[] = [
  /* ---------- Scholarship (HSSP) ---------- */
  {
    id: 'hssp-window',
    module: 'do-now',
    statement: 'The AY27-28 HSSP application window is open July 1, 2026, through December 11, 2026.',
    sourceTitle: HSSP_TITLE,
    sourceUrl: HSSP_GUIDE,
    confidence: 'official',
    short: true,
  },
  {
    id: 'hssp-board2',
    module: 'do-now',
    statement:
      'Board 2: initial application due Dec 11, 2026; documents and test scores by Dec 22, 2026; interview by Mar 5, 2027; board meets Mar 15–26, 2027; results about Apr 2, 2027; last day to accept an offer May 31, 2027.',
    sourceTitle: HSSP_TITLE,
    sourceUrl: HSSP_GUIDE,
    confidence: 'official',
    short: true,
  },
  {
    id: 'hssp-minimums',
    module: 'do-now',
    statement:
      'HSSP minimums: SAT 1310, ACT 28 (science section required) or CLT 93. Super-scored tests are not accepted, and the testing agency must send scores. Minimum GPA is 3.3 unweighted.',
    sourceTitle: HSSP_TITLE,
    sourceUrl: HSSP_GUIDE,
    confidence: 'official',
    short: true,
  },
  {
    id: 'hssp-fitness',
    module: 'do-now',
    statement:
      'The HSSP fitness test is an unofficial, timed 2-mile run, 1 minute of push-ups and 1 minute of sit-ups, given by a school official or parent. It is not pass/fail.',
    sourceTitle: HSSP_TITLE,
    sourceUrl: HSSP_GUIDE,
    confidence: 'official',
    short: true,
  },
  {
    id: 'hssp-letters',
    module: 'do-now',
    statement:
      'Letters of recommendation are not accepted. The interview is scheduled after eligibility is verified.',
    sourceTitle: HSSP_TITLE,
    sourceUrl: HSSP_GUIDE,
    confidence: 'official',
    short: true,
  },
  {
    id: 'hssp-types',
    module: 'do-now',
    statement:
      'Scholarship types: Type 1 (no tuition cap), Type 2 ($18,000/yr cap), Type 4 ($36,000/yr cap) and Housing Conversion ($10,000/yr). All include a $900/yr textbook allowance and a stipend.',
    sourceTitle: 'AFROTC: Apply',
    sourceUrl: 'https://www.afrotc.com/apply/',
    confidence: 'official',
    short: true,
  },
  {
    id: 'hssp-dodmerb',
    module: 'medical',
    statement: 'DoDMERB scheduling happens only after a scholarship offer.',
    sourceTitle: HSSP_TITLE,
    sourceUrl: HSSP_GUIDE,
    confidence: 'official',
    short: true,
  },

  /* ---------- Texas A&M / Det 805 ---------- */
  {
    id: 'det805-size',
    module: 'tamu',
    statement: 'Det 805 is the largest AFROTC detachment in the nation, with 750+ cadets each fall.',
    sourceTitle: 'Texas A&M AFROTC Det 805',
    sourceUrl: DET805,
    confidence: 'university',
  },
  {
    id: 'tamu-patriot',
    module: 'tamu',
    statement:
      "Texas A&M's Patriot Scholarship pays room and board for AFROTC scholarship recipients after other aid is applied.",
    sourceTitle: 'Texas A&M AFROTC Det 805',
    sourceUrl: DET805,
    confidence: 'university',
  },
  {
    id: 'det805-contact',
    module: 'tamu',
    statement: 'Det 805 recruiting contact: det805-recruiting@corps.tamu.edu.',
    sourceTitle: 'Texas A&M AFROTC Det 805',
    sourceUrl: DET805,
    confidence: 'university',
  },

  /* ---------- Rated Board ---------- */
  {
    id: 'rated-timing',
    module: 'slots',
    statement:
      'A national board at AFROTC headquarters selects pilots in the spring of the junior year. Applications are due in the fall of the junior year.',
    sourceTitle: 'Yale AFROTC: Rated Board',
    sourceUrl: YALE,
    confidence: 'university',
    short: true,
  },
  {
    id: 'rated-om-weights',
    module: 'slots',
    statement:
      "Order of Merit weights: PCSM 40%, commander's ranking 25%, Field Training ranking 15%, fitness (PFA) 10%, GPA 10%. The board does not consider your major.",
    sourceTitle: 'AFROTC.info: Rated Board pilot selection',
    sourceUrl: AFROTC_INFO,
    confidence: 'university',
    short: true,
  },
  {
    id: 'rated-afoqt-mins',
    module: 'slots',
    statement: 'Minimum AFOQT scores to compete: Pilot 25, Verbal 15, Quantitative 10.',
    sourceTitle: 'Yale AFROTC: Rated Board',
    sourceUrl: YALE,
    confidence: 'university',
    short: true,
  },
  {
    id: 'rated-rank-all',
    module: 'slots',
    statement: 'Cadets rank all rated jobs: pilot, RPA pilot, combat systems officer and air battle manager.',
    sourceTitle: 'AFROTC.info: Rated Board pilot selection',
    sourceUrl: AFROTC_INFO,
    confidence: 'university',
  },
  {
    id: 'rated-no-stats',
    module: 'slots',
    statement: 'AFROTC does not publish yearly rated board statistics.',
    sourceTitle: 'HonestMOS: AFROTC Rated Board tool',
    sourceUrl: 'https://www.honestmos.com/tools/afrotc-rated-board',
    confidence: 'secondary',
  },
  {
    id: 'rated-afrc-averages',
    module: 'slots',
    statement:
      'For comparison only, Air Force Reserve selectee averages were PCSM 86, AFOQT Pilot 92, GPA 3.6 and 141 flight hours.',
    sourceTitle: 'MilRecruiter: AFRC UFT selection boards',
    sourceUrl: 'https://milrecruiter.com/afrc-uft-selectionboards/',
    confidence: 'secondary',
    caveat: 'These are Reserve board averages, not AFROTC cutoffs.',
  },

  /* ---------- PCSM, AFOQT, TBAS ---------- */
  {
    id: 'pcsm-components',
    module: 'afoqt',
    statement: 'PCSM combines the AFOQT Pilot composite, TBAS and flight hours.',
    sourceTitle: 'JBSA: Air Force refines pilot candidate selection process',
    sourceUrl:
      'https://www.jbsa.mil/News/News/Article/2781085/air-force-refines-pilot-candidate-selection-process-in-support-of-rated-diversi',
    confidence: 'official',
    short: true,
  },
  {
    id: 'pcsm-hour-cap',
    module: 'afoqt',
    statement: 'Since 2021, only the first 60 flight hours count toward PCSM.',
    sourceTitle: 'JBSA: Air Force refines pilot candidate selection process',
    sourceUrl:
      'https://www.jbsa.mil/News/News/Article/2781085/air-force-refines-pilot-candidate-selection-process-in-support-of-rated-diversi',
    confidence: 'official',
    caveat: 'A 2026 prep guide says the current manual caps credit at 41 hours. Confirm with Det 805.',
    short: true,
  },
  {
    id: 'afoqt-superscore',
    module: 'afoqt',
    statement:
      'AFOQT super-scoring: your highest composite from any attempt counts, including for rated boards.',
    sourceTitle: 'AETC: AFOQT, breaking the language barrier',
    sourceUrl:
      'https://www.aetc.af.mil/News/Article-Display/Article/2803199/afoqt-breaking-the-language-barrier',
    confidence: 'official',
    short: true,
  },
  {
    id: 'afoqt-subtests',
    module: 'afoqt',
    statement:
      'AFOQT Form T has 12 subtests: Verbal Analogies, Arithmetic Reasoning, Word Knowledge, Math Knowledge, Reading Comprehension, Situational Judgment, Self-Description Inventory, Physical Science, Table Reading, Instrument Comprehension, Block Counting and Aviation Information.',
    sourceTitle: 'AFPC: AFOQT Form T',
    sourceUrl: 'https://access.afpc.af.mil/pcsmdmz/Form%20T.HTML',
    confidence: 'official',
  },
  {
    id: 'tbas-format',
    module: 'afoqt',
    statement: 'TBAS takes under an hour on a computer with a stick, rudder pedals and headset.',
    sourceTitle: 'AFPC: PCSM and TBAS information',
    sourceUrl: 'https://access.afpc.af.mil/pcsmdmz/Form%20T.HTML',
    confidence: 'official',
  },
  {
    id: 'afoqt-official-prep',
    module: 'afoqt',
    statement: 'Official AFOQT prep (OATTS software and the information pamphlet) is published by AFPC.',
    sourceTitle: 'AFPC: AFOQT Form T',
    sourceUrl: 'https://access.afpc.af.mil/pcsmdmz/Form%20T.HTML',
    confidence: 'official',
  },

  /* ---------- Field Training ---------- */
  {
    id: 'ft-overview',
    module: 'tamu',
    statement:
      'Field Training is about two weeks at Maxwell AFB, Alabama, in the summer between sophomore and junior years. Cadets compete for a slot (enrollment allocation) during the sophomore year. It evaluates leadership, teamwork, fitness and Air Force knowledge.',
    sourceTitle: 'Univ. of Minnesota AFROTC Det 415 FAQ',
    sourceUrl:
      'https://afrotc.umn.edu/sites/afrotc.umn.edu/files/2025-02/afrotc_det_415_faq_guide_25_jul_23.pdf',
    confidence: 'university',
  },

  /* ---------- Fitness ---------- */
  {
    id: 'pfa-2026',
    module: 'fitness',
    statement:
      'New PFA standards took effect July 1, 2026. Cardio: 2-mile run or 20-meter HAMR. Strength: 1-minute push-ups or 2-minute hand-release push-ups. Core: 1-minute sit-ups, 2-minute reverse crunches or a forearm plank. Body composition: waist-to-height ratio. Airmen test every six months.',
    sourceTitle: 'MyAirForceBenefits: Changes coming to fitness requirements',
    sourceUrl: 'https://myairforcebenefits.us.af.mil/Changes-Coming-to-Air-Force-Fitness-Requirements',
    confidence: 'official',
    short: true,
  },
  {
    id: 'pfa-run-weight',
    module: 'fitness',
    statement: 'When announced, the run counted for 50% of the total PFA score.',
    sourceTitle: 'Air & Space Forces Magazine: two-mile run',
    sourceUrl: 'https://www.airandspaceforces.com/air-force-physical-fitness-assessment-two-mile',
    confidence: 'secondary',
    short: true,
  },

  /* ---------- Medical ---------- */
  {
    id: 'med-screens',
    module: 'medical',
    statement:
      'Medical screens: DoDMERB, then the Flying Class I physical, then Medical Flight Screening at Wright-Patterson AFB, which includes eye exams, neuropsychological tests and body measurements.',
    sourceTitle: 'AFRL: USAFSAM FC I Medical Flight Screening',
    sourceUrl:
      'https://www.afrl.af.mil/About-Us/Fact-Sheets/Fact-Sheet-Display/Article/2336839/usafsam-fci-medical-flight-screening/',
    confidence: 'official',
  },
  {
    id: 'med-5pct',
    module: 'medical',
    statement:
      "About 5% of candidates don't meet the standard at screening because of vision or body measurements.",
    sourceTitle: 'WPAFB fact sheet',
    sourceUrl: 'https://www.wpafb.af.mil/Welcome/Fact-Sheets/Display/Article/853108/',
    confidence: 'official',
  },
  {
    id: 'med-height',
    module: 'medical',
    statement:
      'The blanket height rule was replaced by measuring each candidate against each aircraft. The old standard was 5\'4"–6\'5" standing and 34–40 inches sitting.',
    sourceTitle: 'Air Force removes initial height requirement for officer aviators',
    sourceUrl:
      'https://www.af.mil/News/Article-Display/Article/2195833/air-force-removes-initial-height-requirement-for-officer-aviators/',
    confidence: 'official',
  },
  {
    id: 'med-refractive',
    module: 'medical',
    statement: 'PRK, LASIK and related procedures are allowed under specific Air Force rules.',
    sourceTitle: 'USAFSAM corneal refractive surgery checklist',
    sourceUrl:
      'https://www.afrl.af.mil/Portals/90/Documents/711/USAFSAM/AFRL_CRS%20Checklist%2015%20Aug%202022.pdf',
    confidence: 'official',
  },
  {
    id: 'med-common-dq',
    module: 'medical',
    statement:
      'Common disqualifiers include asthma, vision, depression, anxiety, eczema, shoulder and knee conditions, allergies, ADHD and hearing loss.',
    sourceTitle: 'Air & Space Forces Magazine: rethinking medical DQs',
    sourceUrl: 'https://www.airandspaceforces.com/article/rethinking-medical-dqs/',
    confidence: 'secondary',
  },

  /* ---------- Pilot training ---------- */
  {
    id: 'ipt-overview',
    module: 'after',
    statement:
      'Initial Pilot Training: about 120 hours over 139 days at a civilian school, earning private, instrument and multi-engine ratings.',
    sourceTitle: 'Air & Space Forces Magazine: on track for 1,500 new pilots',
    sourceUrl: 'https://www.airandspaceforces.com/air-force-on-track-goal-1500-new-pilots-training-2026/',
    confidence: 'secondary',
  },
  {
    id: 'upt-bases',
    module: 'after',
    statement:
      'Pilot training bases: Columbus AFB (Mississippi), Laughlin AFB (Texas), Vance AFB (Oklahoma) and Sheppard AFB (Texas, Euro-NATO program).',
    sourceTitle: 'Columbus AFB: New student guide to UPT',
    sourceUrl:
      'https://www.columbus.af.mil/Portals/39/Before%20Arriving%20-%20New%20Student%20Guide%20to%20UPT.pdf',
    confidence: 'official',
  },
  {
    id: 'track-select',
    module: 'after',
    statement:
      'Track select comes after the T-6 phase, based on class rank, instructor recommendation and Air Force needs.',
    sourceTitle: 'Columbus AFB: New student guide to UPT',
    sourceUrl:
      'https://www.columbus.af.mil/Portals/39/Before%20Arriving%20-%20New%20Student%20Guide%20to%20UPT.pdf',
    confidence: 'official',
  },
  {
    id: 't7-columbus',
    module: 'after',
    statement:
      'The T-7A Red Hawk is replacing the T-38. Columbus is the first pilot training base to get it, starting in fiscal 2027.',
    sourceTitle: 'Air & Space Forces Magazine: AETC qualifies first T-7 instructor pilots',
    sourceUrl: 'https://www.airandspaceforces.com/aetc-qualifies-first-t-7-red-hawk-instructor-pilots/',
    confidence: 'secondary',
  },
  {
    id: 't7-stick',
    module: 'after',
    statement: 'The T-7A has an F-22-style side stick.',
    sourceTitle: 'JBSA: AETC qualifies first civilian T-7A simulator instructors',
    sourceUrl:
      'https://www.jbsa.mil/News/News/Article/4552168/aetc-makes-history-qualifies-first-civilian-t-7a-simulator-instructors/',
    confidence: 'official',
  },
  {
    id: 'fbf',
    module: 'after',
    statement:
      'Fighter/Bomber Fundamentals combines advanced jet training with the old fighter lead-in course.',
    sourceTitle: 'Columbus AFB: Columbus leans into agile rapid excellence',
    sourceUrl: 'https://www.columbus.af.mil/News/Article/3739666/columbus-leans-into-agile-rapid-excellence/',
    confidence: 'official',
  },
  {
    id: 'assignment-night',
    module: 'after',
    statement: 'On assignment night, a merit score sets the order in which students pick aircraft.',
    sourceTitle: 'Columbus AFB: Assignment night, where dreams come true',
    sourceUrl: 'https://www.columbus.af.mil/News/Article/1392117/assignment-night-where-dreams-come-true/',
    confidence: 'official',
  },
  {
    id: 'adso-10',
    module: 'after',
    statement: 'Pilots owe 10 years of active duty after earning their wings.',
    sourceTitle: 'AirForce.com: Pilot careers',
    sourceUrl: 'https://www.airforce.com/careers/aviation-and-flight/pilot/mobility-pilot',
    confidence: 'official',
  },
  {
    id: 'f22-ftu',
    module: 'after',
    statement: 'The F-22 schoolhouse is at Joint Base Langley-Eustis, Virginia.',
    sourceTitle: 'ACC: F-22 Raptor FTU begins move to JBLE',
    sourceUrl:
      'https://www.acc.af.mil/News/Article-Display/Article/3315512/f-22-raptor-ftu-begins-move-to-jble/',
    confidence: 'official',
  },
  {
    id: 'f22-ftu-output',
    module: 'start',
    statement: 'The F-22 schoolhouse graduated about 28–30 pilots a year.',
    sourceTitle: "Tyndall AFB: The 43d Fighter Squadron's final sting",
    sourceUrl:
      'https://www.tyndall.af.mil/News/Article-Display/Article/3355167/the-43d-fighter-squadrons-final-sting/',
    confidence: 'official',
  },

  /* ---------- F-22 and F-47 outlook ---------- */
  {
    id: 'f22-fy26',
    module: 'start',
    statement: 'The FY2026 budget dropped the push to retire the 32 oldest F-22s.',
    sourceTitle: 'Air & Space Forces Magazine: 2026 budget and the fighter fleet',
    sourceUrl: 'https://www.airandspaceforces.com/2026-budget-air-force-fighter-fleet/',
    confidence: 'secondary',
  },
  /* ---------- Health ---------- */
  {
    id: 'health-sleep',
    module: 'fitness',
    statement:
      'Teenagers 13 to 18 should sleep 8 to 10 hours per 24 hours on a regular basis to promote optimal health.',
    sourceTitle: 'AASM consensus statement: Recommended Amount of Sleep for Pediatric Populations (2016)',
    sourceUrl: 'https://pubmed.ncbi.nlm.nih.gov/27250809/',
    confidence: 'secondary',
    verified: { on: HEALTH_VERIFIED_ON, reverifyBy: HEALTH_REVERIFY },
  },
  {
    id: 'health-activity',
    module: 'fitness',
    statement:
      'Children and adolescents 6 to 17 should do 60 minutes or more of moderate-to-vigorous activity daily, including vigorous, muscle-strengthening and bone-strengthening activity on at least 3 days a week each.',
    sourceTitle: 'Physical Activity Guidelines for Americans, 2nd edition (HHS, 2018)',
    sourceUrl:
      'https://odphp.health.gov/our-work/nutrition-physical-activity/physical-activity-guidelines/current-guidelines/top-10-things-know',
    confidence: 'official',
    verified: { on: HEALTH_VERIFIED_ON, reverifyBy: HEALTH_REVERIFY },
  },
  {
    id: 'health-plate',
    module: 'fitness',
    statement:
      'USDA MyPlate: make half your plate fruits and vegetables, with grains and protein on the other half and dairy on the side.',
    sourceTitle: 'Michigan State University Extension: MyPlate nutrition basics',
    sourceUrl: 'https://www.canr.msu.edu/resources/myplate-nutrition-basics',
    confidence: 'university',
    caveat: 'Summary of USDA guidance. MyPlate.gov is the primary source.',
    verified: { on: HEALTH_VERIFIED_ON, reverifyBy: HEALTH_REVERIFY },
  },
  {
    id: 'health-energy-drinks',
    module: 'fitness',
    statement:
      'The American Academy of Pediatrics says energy drinks should never be consumed by children or adolescents, and water, not sports drinks, should be their main source of hydration.',
    sourceTitle: 'AAP clinical report: Sports Drinks and Energy Drinks for Children and Adolescents (2011)',
    sourceUrl: 'https://pubmed.ncbi.nlm.nih.gov/21624882/',
    confidence: 'secondary',
    caveat: 'Published in 2011; no newer AAP version found.',
    verified: { on: HEALTH_VERIFIED_ON, reverifyBy: HEALTH_REVERIFY },
  },
  {
    id: 'f47-outlook',
    module: 'start',
    statement:
      'The Boeing F-47 is on track for first flight in 2028, and the Air Force plans to buy at least 185.',
    sourceTitle: 'Military Times: F-47 program producing test aircraft on schedule',
    sourceUrl:
      'https://www.militarytimes.com/industry/techwatch/2026/07/30/f-47-program-producing-test-aircraft-on-schedule-for-2028-flight/',
    confidence: 'secondary',
  },
];

export const SEED_FACTS: Fact[] = seeds.map(({ short, verified, ...f }) => ({
  ...f,
  verifiedOn: verified?.on ?? SEED_VERIFIED_ON,
  reverifyBy: verified?.reverifyBy ?? (short ? SHORT : LONG),
}));

/** How far to push `reverifyBy` when a fact is marked re-verified today. */
export function reverifyMonths(fact: Pick<Fact, 'verifiedOn' | 'reverifyBy'>): number {
  const [vy, vm] = fact.verifiedOn.split('-').map(Number);
  const [ry, rm] = fact.reverifyBy.split('-').map(Number);
  const months = (ry - vy) * 12 + (rm - vm);
  return months > 0 ? months : 12;
}
