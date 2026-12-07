import { Tone } from './tone';

/** Loss ratio colour thresholds used across tables and cards. */
export function lossRatioTone(lossRatio: number | null | undefined): Tone {
  if (lossRatio === null || lossRatio === undefined || Number.isNaN(lossRatio)) return 'neutral';
  if (lossRatio < 35) return 'good';
  if (lossRatio < 60) return 'warn';
  return 'bad';
}

export interface WinnabilityLevel {
  label: 'Very Strong' | 'Strong' | 'Medium' | 'Weak';
  /** Filled dots out of 4. */
  dots: 1 | 2 | 3 | 4;
}

export function winnabilityLevel(score: number): WinnabilityLevel {
  if (score >= 80) return { label: 'Very Strong', dots: 4 };
  if (score >= 65) return { label: 'Strong', dots: 3 };
  if (score >= 45) return { label: 'Medium', dots: 2 };
  return { label: 'Weak', dots: 1 };
}

/** Relative change in percent, or null when the base is zero/unknown. */
export function percentChange(from: number, to: number): number | null {
  if (!from) return null;
  return ((to - from) / from) * 100;
}
