import { GaugeGoal } from '../../core/models/dashboard';
import { Tone } from '../utils/tone';

export interface GaugeStatus {
  text: string;
  tone: Tone;
}

/** Human-readable verdict for a gauge goal (e.g. "-6.8% (GOOD)", "ON TARGET"). */
export function gaugeStatus(goal: GaugeGoal): GaugeStatus {
  if (goal.betterWhen === 'range' && goal.targetRange) {
    const [low, high] = goal.targetRange;
    if (goal.value < low) return { text: 'BELOW TARGET', tone: 'warn' };
    if (goal.value > high) return { text: 'ABOVE TARGET', tone: 'warn' };
    return { text: 'ON TARGET', tone: 'good' };
  }
  const target = goal.target ?? 0;
  const delta = Math.round((goal.value - target) * 10) / 10;
  const good = goal.betterWhen === 'lower' ? delta <= 0 : delta >= 0;
  const sign = delta > 0 ? '+' : '';
  return {
    text: `${sign}${delta}% (${good ? 'GOOD' : 'OFF TARGET'})`,
    tone: good ? 'good' : 'bad',
  };
}

/** Position of a value on the gauge scale, clamped to 0–100 (%). */
export function scalePosition(value: number, scale: { min: number; max: number }): number {
  const span = scale.max - scale.min || 1;
  return Math.min(100, Math.max(0, ((value - scale.min) / span) * 100));
}
