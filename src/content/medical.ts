import type { MedicalItem } from '../types';

export const SEED_MEDICAL: MedicalItem[] = [
  { id: 'md-eye', title: 'Eye exam with color vision and depth perception done', done: false, kind: 'check' },
  { id: 'md-body', title: 'Sitting height and body measurements taken', done: false, kind: 'check' },
  {
    id: 'md-injury',
    title: 'Copies of sports injury and concussion records gathered',
    done: false,
    kind: 'check',
  },
  { id: 'md-surgery', title: 'Copies of any surgery records gathered', done: false, kind: 'check' },
  {
    id: 'md-rx',
    title: 'Ask about flying implications before any new prescription',
    done: false,
    kind: 'reminder',
  },
  { id: 'md-hearing', title: 'Hearing protection routine in place', done: false, kind: 'check' },
  { id: 'md-dodmerb', title: 'DoDMERB', done: false, kind: 'tracker', status: 'notStarted' },
  { id: 'md-fc1', title: 'Flying Class I physical', done: false, kind: 'tracker', status: 'notStarted' },
  {
    id: 'md-mfs',
    title: 'Medical Flight Screening (Wright-Patterson AFB)',
    done: false,
    kind: 'tracker',
    status: 'notStarted',
  },
];
