export const POLICY_LINES = [
  'Marine Cargo',
  'General Liability',
  'Workers Comp',
  'Property',
  'Umbrella',
  'D&O Liability',
  'Medical Malpractice',
  'Environmental Liability',
  'Cyber Liability',
  'Product Liability',
  'Professional Liability',
  'Aviation Liability',
] as const;
export type PolicyLine = (typeof POLICY_LINES)[number];

export const POLICY_STATUSES = ['Active', 'Pending', 'Expired', 'Cancelled'] as const;
export type PolicyStatus = (typeof POLICY_STATUSES)[number];

/** Policy number format, e.g. `MC-2026-0001`. */
export const POLICY_NO_PATTERN = /^[A-Z]{2}-\d{4}-\d{4}$/;

export interface Policy {
  id: number;
  accountId: number;
  policyNo: string;
  lob: PolicyLine;
  status: PolicyStatus;
  effective: string | null;
  expiration: string | null;
  expiringTech: number;
  expiringPremium: number;
  renewalToTech: number;
  renewalTech: number;
  /** Renewal (current) premium. */
  premium: number;
  lossRatio: number | null;
}

export type PolicyDraft = Omit<Policy, 'id' | 'accountId'>;
