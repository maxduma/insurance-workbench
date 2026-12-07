export interface AccountAlert {
  id: number;
  accountId: number;
  title: string;
  detail: string;
  action: string;
}

export interface WinnabilityFactor {
  label: string;
  /** Impact on winnability in percentage points (negative = decreasing). */
  impact: number;
}

export interface Winnability {
  id: number;
  accountId: number;
  score: number;
  history: { label: string; score: number }[];
  marketAverage: number;
  topCompetitor: number;
  increasing: WinnabilityFactor[];
  decreasing: WinnabilityFactor[];
}

export interface Recommendation {
  id: number;
  accountId: number;
  title: string;
  description: string;
  applied: boolean;
}

export interface AccountMetrics {
  id: number;
  accountId: number;
  premiumPrevYear: number;
  premiumCurrentYear: number;
  premiumTarget: number;
  lossRatioTarget: number;
}

export type MessageStatus = 'new' | 'read' | 'responded';

export interface Message {
  id: number;
  accountId: number;
  subject: string;
  from: string;
  sentAt: string;
  status: MessageStatus;
  attachments: number;
  body: string;
}
