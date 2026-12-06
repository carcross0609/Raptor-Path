import start from './course/01-read-this-first.md?raw';
import doNow from './course/02-do-now.md?raw';
import slots from './course/03-pilot-slots.md?raw';
import afoqt from './course/04-afoqt-tbas-pcsm.md?raw';
import flying from './course/05-flying.md?raw';
import medical from './course/06-medical.md?raw';
import fitness from './course/07-fitness.md?raw';
import tamu from './course/08-tamu-det805.md?raw';
import after from './course/09-after-commissioning.md?raw';
import knowledge from './course/10-fighter-knowledge.md?raw';

export interface CourseModule {
  id: string; // also the `module` key used by facts
  number: number;
  title: string;
  body: string; // markdown with {{fact:id}} source chips and $math$
}

export const COURSE_MODULES: CourseModule[] = [
  { id: 'start', number: 1, title: 'Read this first', body: start },
  { id: 'do-now', number: 2, title: 'Do now', body: doNow },
  { id: 'slots', number: 3, title: 'How pilot slots are decided', body: slots },
  { id: 'afoqt', number: 4, title: 'AFOQT, TBAS and PCSM', body: afoqt },
  { id: 'flying', number: 5, title: 'Flying, the license and the home sim', body: flying },
  { id: 'medical', number: 6, title: 'Medical and body size', body: medical },
  { id: 'fitness', number: 7, title: 'Fitness', body: fitness },
  { id: 'tamu', number: 8, title: 'Texas A&M and Det 805, year by year', body: tamu },
  { id: 'after', number: 9, title: 'After commissioning', body: after },
  { id: 'knowledge', number: 10, title: 'Fighter-pilot knowledge', body: knowledge },
];

export const MODULE_TITLE: Record<string, string> = Object.fromEntries(
  COURSE_MODULES.map((m) => [m.id, m.title]),
);
