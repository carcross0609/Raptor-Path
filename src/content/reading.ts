import type { ReadingItem } from '../types';

export const SEED_READING: ReadingItem[] = [
  {
    id: 'rd-phak',
    title: "Pilot's Handbook of Aeronautical Knowledge",
    author: 'FAA',
    url: 'https://www.faa.gov/regulations_policies/handbooks_manuals/aviation/phak',
    status: 'notStarted',
  },
  {
    id: 'rd-afh',
    title: 'Airplane Flying Handbook',
    author: 'FAA',
    url: 'https://www.faa.gov/regulations_policies/handbooks_manuals/aviation/airplane_handbook',
    status: 'notStarted',
  },
  { id: 'rd-stick', title: 'Stick and Rudder', author: 'Wolfgang Langewiesche', status: 'notStarted' },
  {
    id: 'rd-ifh',
    title: 'Instrument Flying Handbook',
    author: 'FAA',
    url: 'https://www.faa.gov/regulations_policies/handbooks_manuals/aviation/instrument_flying_handbook',
    status: 'notStarted',
  },
  {
    id: 'rd-boyd',
    title: 'Boyd: The Fighter Pilot Who Changed the Art of War',
    author: 'Robert Coram',
    status: 'notStarted',
  },
  {
    id: 'rd-shaw',
    title: 'Fighter Combat: Tactics and Maneuvering',
    author: 'Robert Shaw',
    status: 'notStarted',
  },
  { id: 'rd-eo', title: 'Extreme Ownership', author: 'Jocko Willink and Leif Babin', status: 'notStarted' },
  {
    id: 'rd-asf',
    title: 'Air & Space Forces Magazine (weekly)',
    author: 'Air & Space Forces Association',
    url: 'https://www.airandspaceforces.com/',
    status: 'reading',
  },
];
