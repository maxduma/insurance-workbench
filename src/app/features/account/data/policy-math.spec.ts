import { Policy } from '../../../core/models/policy';
import { exposureDistribution, policyRateChange, policyTotals } from './policy-math';

const policy = (overrides: Partial<Policy>): Policy => ({
  id: 1,
  accountId: 103,
  policyNo: 'MC-2026-0001',
  lob: 'Marine Cargo',
  status: 'Active',
  effective: '2026-06-30',
  expiration: '2027-06-30',
  expiringTech: 0,
  expiringPremium: 0,
  renewalToTech: 0,
  renewalTech: 0,
  premium: 0,
  lossRatio: null,
  ...overrides,
});

// The Maritime Logistics Corp book from the mockup.
const maritime = [
  policy({
    id: 1,
    lob: 'Marine Cargo',
    expiringTech: 587_500,
    expiringPremium: 605_000,
    renewalToTech: 610_000,
    renewalTech: 620_000,
    premium: 625_000,
    lossRatio: 22,
  }),
  policy({
    id: 2,
    lob: 'General Liability',
    expiringTech: 160_000,
    expiringPremium: 165_000,
    renewalToTech: 170_000,
    renewalTech: 172_500,
    premium: 175_000,
    lossRatio: 55,
  }),
  policy({
    id: 3,
    lob: 'Workers Comp',
    status: 'Pending',
    renewalToTech: 73_500,
    renewalTech: 75_000,
    premium: 75_000,
  }),
  policy({
    id: 4,
    lob: 'Umbrella',
    expiringTech: 245_000,
    expiringPremium: 250_000,
    renewalToTech: 267_500,
    renewalTech: 270_000,
    premium: 275_000,
    lossRatio: 78,
  }),
];

describe('policy math', () => {
  it('computes per-policy rate change and N/A without an expiring premium', () => {
    expect(policyRateChange(maritime[0])).toBe(3.3);
    expect(policyRateChange(maritime[1])).toBe(6.1);
    expect(policyRateChange(maritime[2])).toBeNull();
  });

  it('aggregates the TOTAL row', () => {
    expect(policyTotals(maritime)).toEqual({
      count: 4,
      expiringTech: 992_500,
      expiringPremium: 1_020_000,
      renewalToTech: 1_121_000,
      renewalTech: 1_137_500,
      premium: 1_150_000,
      rateChange: 5.4,
      lossRatio: 41.7,
    });
  });

  it('computes exposure distribution by premium share, excluding the umbrella layer', () => {
    expect(exposureDistribution(maritime).map(({ line, share }) => [line, share])).toEqual([
      ['Marine Cargo', 71.4],
      ['General Liability', 20],
      ['Workers Comp', 8.6],
    ]);
  });

  it('handles an empty book', () => {
    expect(policyTotals([])).toMatchObject({ count: 0, rateChange: null, lossRatio: null });
    expect(exposureDistribution([])).toEqual([]);
  });
});
