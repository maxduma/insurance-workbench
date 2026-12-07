import { GaugeGoal } from '../../core/models/dashboard';
import { gaugeStatus, scalePosition } from '../charts/gauge-status';
import { lossRatioTone, percentChange, winnabilityLevel } from './scores';

describe('lossRatioTone', () => {
  it('maps loss ratio thresholds to tones', () => {
    expect(lossRatioTone(25)).toBe('good');
    expect(lossRatioTone(34.9)).toBe('good');
    expect(lossRatioTone(35)).toBe('warn');
    expect(lossRatioTone(59)).toBe('warn');
    expect(lossRatioTone(60)).toBe('bad');
    expect(lossRatioTone(null)).toBe('neutral');
  });
});

describe('winnabilityLevel', () => {
  it('derives label and filled dots from the score', () => {
    expect(winnabilityLevel(82)).toEqual({ label: 'Very Strong', dots: 4 });
    expect(winnabilityLevel(72)).toEqual({ label: 'Strong', dots: 3 });
    expect(winnabilityLevel(54)).toEqual({ label: 'Medium', dots: 2 });
    expect(winnabilityLevel(20)).toEqual({ label: 'Weak', dots: 1 });
  });
});

describe('percentChange', () => {
  it('returns null when the base is zero', () => {
    expect(percentChange(0, 100)).toBeNull();
    expect(percentChange(100, 110)).toBeCloseTo(10);
  });
});

describe('gaugeStatus', () => {
  const base: GaugeGoal = {
    id: 1,
    kind: 'gauge',
    label: 'Loss ratio',
    unit: '%',
    value: 48.2,
    target: 55,
    betterWhen: 'lower',
    scale: { min: 20, max: 90 },
    bands: [],
  };

  it('reports the delta against a "lower is better" target', () => {
    expect(gaugeStatus(base)).toEqual({ text: '-6.8% (GOOD)', tone: 'good' });
    expect(gaugeStatus({ ...base, value: 60 })).toEqual({ text: '+5% (OFF TARGET)', tone: 'bad' });
  });

  it('reports range targets', () => {
    const retention: GaugeGoal = {
      ...base,
      betterWhen: 'range',
      target: undefined,
      targetRange: [85, 90],
      value: 88,
    };
    expect(gaugeStatus(retention).text).toBe('ON TARGET');
    expect(gaugeStatus({ ...retention, value: 80 }).text).toBe('BELOW TARGET');
  });

  it('clamps positions to the scale', () => {
    expect(scalePosition(55, { min: 20, max: 90 })).toBe(50);
    expect(scalePosition(200, { min: 20, max: 90 })).toBe(100);
  });
});
