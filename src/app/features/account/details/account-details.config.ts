/**
 * Navigation structure of the Account Details side panel (static UI configuration,
 * not domain data). Only Winnability is implemented; the rest render a placeholder.
 */
export interface DetailSection {
  id: string;
  label: string;
  items: { id: string; label: string }[];
}

export const DETAIL_SECTIONS: readonly DetailSection[] = [
  {
    id: 'decision',
    label: 'Decision support',
    items: [
      { id: 'winnability', label: 'Winnability' },
      { id: 'exposure', label: 'Exposure Review & Suggested Coverage' },
      { id: 'strategy', label: 'Portfolio Strategy Alignment' },
      { id: 'brokers', label: 'Broker Analytics' },
    ],
  },
  {
    id: 'risk',
    label: 'Risk assessment',
    items: [
      { id: 'risk-profile', label: 'Risk Profile' },
      { id: 'loss-history', label: 'Loss History' },
      { id: 'cat-exposure', label: 'CAT Exposure' },
      { id: 'inspections', label: 'Inspections' },
      { id: 'claims', label: 'Open Claims' },
      { id: 'controls', label: 'Risk Controls' },
    ],
  },
  {
    id: 'documents',
    label: 'Documents and compliance',
    items: [
      { id: 'documents', label: 'Documents' },
      { id: 'kyc', label: 'KYC & Sanctions' },
    ],
  },
];
