import { useSettings } from '../hooks';

export interface ChartColors {
  accent: string;
  ink: string;
  muted: string;
  line: string;
  warn: string;
  ok: string;
  danger: string;
  panel: string;
  series: string[];
}

/** Mirrors the CSS variables in index.css. SVG attributes can't resolve CSS variables. */
const DARK: ChartColors = {
  accent: 'rgb(214,255,31)',
  ink: 'rgb(241,240,234)',
  muted: 'rgb(160,161,155)',
  line: 'rgb(48,48,45)',
  warn: 'rgb(255,153,51)',
  ok: 'rgb(110,231,183)',
  danger: 'rgb(255,99,88)',
  panel: 'rgb(14,14,13)',
  series: ['rgb(214,255,31)', '#a5b4fc', 'rgb(110,231,183)', 'rgb(255,153,51)', '#f9a8d4', '#e7e5dc'],
};

const LIGHT: ChartColors = {
  accent: 'rgb(77,94,0)',
  ink: 'rgb(10,10,10)',
  muted: 'rgb(82,82,77)',
  line: 'rgb(196,194,185)',
  warn: 'rgb(158,68,0)',
  ok: 'rgb(4,110,80)',
  danger: 'rgb(180,28,28)',
  panel: 'rgb(250,250,246)',
  series: ['rgb(77,94,0)', '#4338ca', 'rgb(4,110,80)', 'rgb(158,68,0)', '#be185d', '#3f3f3a'],
};

export function useChartColors(): ChartColors {
  const [settings] = useSettings();
  return settings.theme === 'light' ? LIGHT : DARK;
}
