export const WORK_QUEUES = ['assigned', 'pending', 'referral'] as const;
export type WorkQueueId = (typeof WORK_QUEUES)[number];

export type WorkItemStatus = 'New' | 'Pending Review' | 'Completed';

export interface WorkItem {
  id: number;
  originator: string;
  /** Client account name (`account` in the brief's seed). */
  account: string;
  line: string;
  type: string;
  status: WorkItemStatus;
  created: string;
  due: string;
  queue: WorkQueueId;
  accountId: number | null;
  priority: 'High' | 'Normal';
}
