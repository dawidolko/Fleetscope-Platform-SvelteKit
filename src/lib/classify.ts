/*
 * Choropleth classes: splits the values shown on a map into five quantile
 * classes and gives each value its colour step. The map and its legend share
 * one classification, so a colour always means the same range.
 */
export interface Classes {
  breaks: number[];
  min: number;
  max: number;
  step: (value: number | null | undefined) => number;
}

export function classify(values: (number | null | undefined)[], count = 5): Classes {
  const sorted = values
    .filter((v): v is number => typeof v === 'number' && Number.isFinite(v))
    .sort((a, b) => a - b);
  if (sorted.length === 0) return { breaks: [], min: 0, max: 0, step: () => 0 };
  const breaks: number[] = [];
  for (let i = 1; i < count; i += 1) {
    breaks.push(sorted[Math.min(sorted.length - 1, Math.floor((sorted.length * i) / count))]);
  }
  return {
    breaks,
    min: sorted[0],
    max: sorted[sorted.length - 1],
    step: (value) => {
      if (typeof value !== 'number' || !Number.isFinite(value)) return 0;
      let index = 0;
      while (index < breaks.length && value >= breaks[index]) index += 1;
      return index + 1;
    },
  };
}

export function rampColor(step: number): string {
  if (step <= 0) return readVar('--ramp-none');
  return readVar(`--ramp-${step}`);
}

export function readVar(name: string): string {
  if (typeof document === 'undefined') return '#888';
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || '#888';
}
