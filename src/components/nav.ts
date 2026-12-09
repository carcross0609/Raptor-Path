/** Every page, in menu order, with the group it sits under in the full-screen menu. */
export interface NavItem {
  to: string;
  label: string;
  group: 'Plan' | 'Train' | 'Record' | 'Reference';
  /** Shown in the top bar on wide screens. */
  primary?: boolean;
}

export const NAV: NavItem[] = [
  { to: '/dashboard', label: 'Dashboard', group: 'Plan', primary: true },
  { to: '/timeline', label: 'Timeline', group: 'Plan', primary: true },
  { to: '/checklist', label: 'Checklist', group: 'Plan', primary: true },
  { to: '/review', label: 'Weekly review', group: 'Plan' },
  { to: '/practice', label: 'Practice', group: 'Train', primary: true },
  { to: '/course', label: 'Course', group: 'Train', primary: true },
  { to: '/study', label: 'Study', group: 'Train' },
  { to: '/health', label: 'Health', group: 'Train', primary: true },
  { to: '/logs', label: 'Logbooks', group: 'Record', primary: true },
  { to: '/estimator', label: 'Estimator', group: 'Record', primary: true },
  { to: '/facts', label: 'Facts', group: 'Reference' },
  { to: '/medical', label: 'Medical', group: 'Reference' },
  { to: '/settings', label: 'Settings', group: 'Reference' },
];

export const NAV_GROUPS = ['Plan', 'Train', 'Record', 'Reference'] as const;

/** The nav entry for a path, matching nested routes like /practice/math to /practice. */
export function navFor(pathname: string): { item: NavItem; index: number } | undefined {
  const index = NAV.findIndex((n) => pathname === n.to || pathname.startsWith(`${n.to}/`));
  return index >= 0 ? { item: NAV[index], index } : undefined;
}
