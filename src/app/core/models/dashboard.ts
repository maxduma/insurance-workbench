import { Tone } from '../../shared/utils/tone';

export interface NewsItem {
  id: number;
  title: string;
  source: string;
  publishedAt: string;
  impact: 'negative' | 'warning' | 'info';
}

export interface GoalBand {
  from: number;
  to: number;
  tone: Tone;
}

export interface GaugeGoal {
  id: number;
  kind: 'gauge';
  label: string;
  unit: '%';
  value: number;
  target?: number;
  targetRange?: [number, number];
  betterWhen: 'lower' | 'higher' | 'range';
  scale: { min: number; max: number };
  bands: GoalBand[];
}

export interface ProgressGoal {
  id: number;
  kind: 'progress';
  label: string;
  unit: 'currency';
  value: number;
  target: number;
}

export type PortfolioGoal = GaugeGoal | ProgressGoal;

export interface CurrentUser {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
}
