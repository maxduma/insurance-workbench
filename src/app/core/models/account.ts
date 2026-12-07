export const ACCOUNT_STATUSES = ['Active', 'Under review', 'Pending', 'Inactive'] as const;
export type AccountStatus = (typeof ACCOUNT_STATUSES)[number];

export const APPETITES = ['HIGH', 'MEDIUM', 'CAUTIOUS', 'LOW'] as const;
export type Appetite = (typeof APPETITES)[number];

export interface ComplianceItem {
  label: string;
  done: boolean;
}

export interface Account {
  id: number;
  name: string;
  /** Industry / size label shown under the account name. */
  type: string;
  segment: string;
  line: string;
  broker: string;
  owner: string;
  renewalDate: string;
  premium: number;
  ratedPremium: number;
  /** Loss ratio in percent (0–100+). */
  lossRatio: number;
  appetite: Appetite;
  status: AccountStatus;
  triage: number;
  /** Winnability score 0–100. */
  winnability: number;
  accountNo: string;
  address: { street: string; city: string };
  underwriter: string;
  /** Index of the last completed lifecycle stage (see ACCOUNT_STAGES). */
  stage: number;
  compliance: ComplianceItem[];
}

export const ACCOUNT_STAGES = ['Submitted', 'Review', 'Quote', 'Bind', 'Issue', 'Renew'] as const;

export interface Page<T> {
  items: T[];
  total: number;
}
