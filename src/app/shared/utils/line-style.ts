import { IconName } from '../ui/icon';

export interface LineStyle {
  icon: IconName;
  color: string;
}

const LINE_STYLES: Record<string, LineStyle> = {
  'Marine Cargo': { icon: 'ship', color: 'var(--color-primary)' },
  'General Liability': { icon: 'shield', color: 'var(--color-success)' },
  'Workers Comp': { icon: 'shield-user', color: 'var(--color-violet)' },
  Property: { icon: 'property', color: 'var(--color-warning)' },
  Umbrella: { icon: 'umbrella', color: '#ef4444' },
};

const DEFAULT_STYLE: LineStyle = { icon: 'briefcase', color: 'var(--color-text-muted)' };

/** Icon + accent colour for a line of business. */
export function lineStyle(line: string): LineStyle {
  return LINE_STYLES[line] ?? DEFAULT_STYLE;
}
