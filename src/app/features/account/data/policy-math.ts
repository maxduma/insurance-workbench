import { Policy } from '../../../core/models/policy';
import { percentChange } from '../../../shared/utils/scores';

export interface PolicyTotals {
  count: number;
  expiringTech: number;
  expiringPremium: number;
  renewalToTech: number;
  renewalTech: number;
  premium: number;
  /** Premium change vs expiring, over policies that have an expiring premium. */
  rateChange: number | null;
  /** Premium-weighted loss ratio over policies with a known loss ratio. */
  lossRatio: number | null;
}

export interface ExposureShare {
  line: string;
  premium: number;
  /** Share of total premium in percent. */
  share: number;
}

const round1 = (value: number): number => Math.round(value * 10) / 10;

export function policyRateChange(
  policy: Pick<Policy, 'expiringPremium' | 'premium'>,
): number | null {
  const change = percentChange(policy.expiringPremium, policy.premium);
  return change === null ? null : round1(change);
}

export function policyTotals(policies: readonly Policy[]): PolicyTotals {
  const sum = (pick: (p: Policy) => number) => policies.reduce((acc, p) => acc + pick(p), 0);

  const renewing = policies.filter((p) => p.expiringPremium > 0);
  const rateChange = percentChange(
    renewing.reduce((acc, p) => acc + p.expiringPremium, 0),
    renewing.reduce((acc, p) => acc + p.premium, 0),
  );

  const rated = policies.filter((p) => p.lossRatio !== null);
  const ratedPremium = rated.reduce((acc, p) => acc + p.premium, 0);
  const lossRatio = ratedPremium
    ? rated.reduce((acc, p) => acc + (p.lossRatio ?? 0) * p.premium, 0) / ratedPremium
    : null;

  return {
    count: policies.length,
    expiringTech: sum((p) => p.expiringTech),
    expiringPremium: sum((p) => p.expiringPremium),
    renewalToTech: sum((p) => p.renewalToTech),
    renewalTech: sum((p) => p.renewalTech),
    premium: sum((p) => p.premium),
    rateChange: rateChange === null ? null : round1(rateChange),
    lossRatio: lossRatio === null ? null : round1(lossRatio),
  };
}

/**
 * Premium share per line of business. Umbrella is an excess layer on top of the
 * primary lines, and cancelled/expired policies carry no exposure, so both are excluded.
 */
export function exposureDistribution(policies: readonly Policy[]): ExposureShare[] {
  const byLine = new Map<string, number>();
  for (const policy of policies) {
    if (policy.lob === 'Umbrella' || policy.status === 'Cancelled' || policy.status === 'Expired')
      continue;
    byLine.set(policy.lob, (byLine.get(policy.lob) ?? 0) + policy.premium);
  }
  const total = [...byLine.values()].reduce((acc, value) => acc + value, 0);
  if (!total) return [];
  return [...byLine.entries()]
    .map(([line, premium]) => ({ line, premium, share: round1((premium / total) * 100) }))
    .sort((a, b) => b.premium - a.premium);
}
