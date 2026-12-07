// Deterministic generator for server/seed.json: `npm run seed`.
// Records quoted in the assignment brief (Acme GmbH 101, policy 5001, work item 1,
// news 1) are kept verbatim; the rest extends them to match the mockups.
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

let s = 42;
const rnd = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
const pick = (arr) => arr[Math.floor(rnd() * arr.length)];
const int = (min, max) => Math.floor(rnd() * (max - min + 1)) + min;
const round = (n, step) => Math.round(n / step) * step;

const ME = 'Arthur Reed';
const brokers = [
  'Willis Towers',
  'Aon Risk',
  'Marsh McLennan',
  'Gallagher',
  'Lockton',
  'Hub International',
];
const underwriters = [
  'Kate Johnson',
  'Sam Masters',
  'Annalise Willis',
  'Ana Killian',
  'Patrick Devenport',
];
const cities = [
  ['425 Harbor Boulevard, Suite 300', 'Seattle, WA 98104'],
  ['1200 Market Street', 'San Francisco, CA 94103'],
  ['77 Water Street, Floor 12', 'New York, NY 10005'],
  ['500 Congress Avenue', 'Austin, TX 78701'],
  ['18 Industrial Way', 'Chicago, IL 60607'],
  ['9 Seaport Lane', 'Boston, MA 02210'],
  ['Friedrichstraße 68', '10117 Berlin, Germany'],
];
const complianceLabels = [
  'KYC verification',
  'Required Documentation',
  'Regulatory approval',
  'Financial Verification',
];

const designAccounts = [
  // From the brief: { id: 101, name: 'Acme GmbH', status: 'Active', segment: 'Mid-Market', owner: 'Jane Doe' }
  {
    name: 'Acme GmbH',
    type: 'Manufacturing',
    segment: 'Mid-Market',
    line: 'Property',
    broker: 'Gallagher',
    renewalDate: '2025-09-01',
    premium: 12500,
    ratedPremium: 13800,
    lossRatio: 41,
    appetite: 'MEDIUM',
    status: 'Active',
    triage: 140,
    winnability: 63,
    owner: 'Jane Doe',
  },
  // From the dashboard mockup (102–105)
  {
    name: 'NAMEX Tech Solutions',
    type: 'Large Enterprise',
    segment: 'Large Enterprise',
    line: 'D&O Liability',
    broker: 'Willis Towers',
    renewalDate: '2025-04-16',
    premium: 2300000,
    ratedPremium: 2800000,
    lossRatio: 32,
    appetite: 'HIGH',
    status: 'Active',
    triage: 180,
    winnability: 86,
  },
  {
    name: 'Alliance Healthcare Systems',
    type: 'Mid-Market',
    segment: 'Mid-Market',
    line: 'Medical Malpractice',
    broker: 'Aon Risk',
    renewalDate: '2025-06-30',
    premium: 1700000,
    ratedPremium: 1900000,
    lossRatio: 38,
    appetite: 'MEDIUM',
    status: 'Under review',
    triage: 165,
    winnability: 72,
  },
  {
    name: 'Maritime Logistics Corp',
    type: 'Shipping/Logistics',
    segment: 'Mid-Market',
    line: 'Marine Cargo',
    broker: 'Marsh McLennan',
    renewalDate: '2025-09-05',
    premium: 875000,
    ratedPremium: 920000,
    lossRatio: 25,
    appetite: 'HIGH',
    status: 'Active',
    triage: 182,
    winnability: 82,
  },
  {
    name: 'GreenField Energy Ltd',
    type: 'Energy Sector',
    segment: 'Large Enterprise',
    line: 'Environmental Liability',
    broker: 'Aon Risk',
    renewalDate: '2025-07-22',
    premium: 1200000,
    ratedPremium: 1400000,
    lossRatio: 67,
    appetite: 'CAUTIOUS',
    status: 'Under review',
    triage: 158,
    winnability: 54,
  },
];

const extraNames = [
  ['NorthStar Financial Group', 'Financial Services', 'D&O Liability'],
  ['QuantumTech Industries', 'Technology', 'Product Liability'],
  ['Harborview Hotels Group', 'Hospitality', 'Property'],
  ['Pinnacle Construction Co', 'Construction', 'General Liability'],
  ['BlueRiver Foods Inc', 'Food & Beverage', 'Product Liability'],
  ['Summit Logistics LLC', 'Shipping/Logistics', 'Marine Cargo'],
  ['Orion Aerospace Ltd', 'Aerospace', 'Aviation Liability'],
  ['Redwood Pharma AG', 'Life Sciences', 'Product Liability'],
  ['Coastal Marine Services', 'Shipping/Logistics', 'Marine Cargo'],
  ['Silverline Retail Corp', 'Retail', 'Property'],
  ['Vertex Data Centers', 'Technology', 'Cyber Liability'],
  ['Evergreen Agritech', 'Agriculture', 'Environmental Liability'],
  ['Ironclad Manufacturing', 'Manufacturing', 'Workers Comp'],
  ['Lumen Media Holdings', 'Media', 'Professional Liability'],
  ['Atlas Mining Corp', 'Energy Sector', 'Environmental Liability'],
  ['Crescent Hospitality', 'Hospitality', 'General Liability'],
  ['Nova Biotech Labs', 'Life Sciences', 'Cyber Liability'],
  ['Granite Real Estate Trust', 'Real Estate', 'Property'],
  ['Sterling Auto Parts', 'Automotive', 'Product Liability'],
  ['Polaris Shipping AS', 'Shipping/Logistics', 'Marine Cargo'],
  ['BPM Real Estate Group', 'Real Estate', 'Property'],
];

const lossToAppetite = (lr) =>
  lr < 35 ? 'HIGH' : lr < 50 ? 'MEDIUM' : lr < 65 ? 'CAUTIOUS' : 'LOW';
const statuses = [
  'Active',
  'Active',
  'Active',
  'Under review',
  'Under review',
  'Pending',
  'Inactive',
];

const accounts = [];
let id = 101;
for (const a of designAccounts) {
  accounts.push({ id: id++, ...a, owner: a.owner ?? ME });
}
for (const [name, type, line] of extraNames) {
  const premium = round(int(150, 3200) * 1000, 5000);
  const lossRatio = int(14, 78);
  const month = String(int(1, 12)).padStart(2, '0');
  const day = String(int(1, 28)).padStart(2, '0');
  accounts.push({
    id: id++,
    name,
    type,
    segment:
      premium > 2000000 ? 'Large Enterprise' : premium > 500000 ? 'Mid-Market' : 'Small Business',
    line,
    broker: pick(brokers),
    renewalDate: `${pick(['2025', '2026'])}-${month}-${day}`,
    premium,
    ratedPremium: round(premium * (1 + int(-5, 25) / 100), 5000),
    lossRatio,
    appetite: lossToAppetite(lossRatio),
    status: pick(statuses),
    triage: int(110, 195),
    winnability: Math.max(20, Math.min(95, 100 - lossRatio + int(-10, 15))),
    owner: rnd() > 0.2 ? ME : pick(['Jane Doe', 'Mark Klein']),
  });
}
for (const a of accounts) {
  const [street, city] = a.name === 'Maritime Logistics Corp' ? cities[0] : pick(cities);
  Object.assign(a, {
    accountNo: String(a.name === 'Maritime Logistics Corp' ? 54383 : int(10000, 99999)),
    address: { street, city },
    underwriter: a.name === 'Maritime Logistics Corp' ? 'Kate Johnson' : pick(underwriters),
    stage: a.name === 'Maritime Logistics Corp' ? 4 : int(0, 5),
    compliance: complianceLabels.map((label) => ({
      label,
      done: a.name === 'Maritime Logistics Corp' ? true : rnd() > 0.3,
    })),
  });
}

// ---- Policies -------------------------------------------------------------
const lobCode = {
  'Marine Cargo': 'MC',
  'General Liability': 'GL',
  'Workers Comp': 'WC',
  Property: 'PR',
  Umbrella: 'UM',
  'D&O Liability': 'DO',
  'Medical Malpractice': 'MM',
  'Environmental Liability': 'EL',
  'Cyber Liability': 'CY',
  'Product Liability': 'PL',
  'Professional Liability': 'PI',
  'Aviation Liability': 'AV',
};
let policyId = 5001;
let seq = 1;
const policyNo = (lob, year) => `${lobCode[lob]}-${year}-${String(seq++).padStart(4, '0')}`;
const policies = [];
const maritime = accounts.find((a) => a.name === 'Maritime Logistics Corp');
const acme = accounts.find((a) => a.name === 'Acme GmbH');
policies.push({
  id: policyId++,
  accountId: acme.id,
  policyNo: 'PL-2025-0001',
  lob: 'Property',
  status: 'Active',
  effective: '2025-09-01',
  expiration: '2026-08-31',
  expiringTech: 11800,
  expiringPremium: 12000,
  renewalToTech: 12300,
  renewalTech: 12400,
  premium: 12500,
  lossRatio: 41,
});
const mPolicies = [
  [
    'Marine Cargo',
    'Active',
    '2026-06-30',
    '2027-06-30',
    587500,
    605000,
    610000,
    620000,
    625000,
    22,
  ],
  [
    'General Liability',
    'Active',
    '2026-06-30',
    '2027-06-30',
    160000,
    165000,
    170000,
    172500,
    175000,
    55,
  ],
  ['Workers Comp', 'Pending', null, null, 0, 0, 73500, 75000, 75000, null],
  ['Umbrella', 'Active', '2026-03-13', '2027-03-13', 245000, 250000, 267500, 270000, 275000, 78],
];
for (const [
  lob,
  status,
  effective,
  expiration,
  expiringTech,
  expiringPremium,
  renewalToTech,
  renewalTech,
  premium,
  lossRatio,
] of mPolicies) {
  policies.push({
    id: policyId++,
    accountId: maritime.id,
    policyNo: policyNo(lob, '2026'),
    lob,
    status,
    effective,
    expiration,
    expiringTech,
    expiringPremium,
    renewalToTech,
    renewalTech,
    premium,
    lossRatio,
  });
}
const secondaryLobs = [
  'General Liability',
  'Workers Comp',
  'Umbrella',
  'Property',
  'Cyber Liability',
];
for (const a of accounts) {
  if (a === maritime || a === acme) continue;
  const lobs = [
    a.line,
    ...secondaryLobs
      .filter((l) => l !== a.line)
      .sort(() => rnd() - 0.5)
      .slice(0, int(1, 3)),
  ];
  lobs.forEach((lob, i) => {
    const premium = round(i === 0 ? a.premium * 0.6 : a.premium * (0.08 + rnd() * 0.2), 500);
    const expiringPremium = round(premium / (1 + int(-2, 11) / 100), 500);
    const year = a.renewalDate.slice(0, 4);
    const effective = `${year}-${a.renewalDate.slice(5)}`;
    const expiration = `${Number(year) + 1}-${a.renewalDate.slice(5)}`;
    const pending = rnd() > 0.85;
    policies.push({
      id: policyId++,
      accountId: a.id,
      policyNo: policyNo(lob, year),
      lob,
      status: pending ? 'Pending' : 'Active',
      effective: pending ? null : effective,
      expiration: pending ? null : expiration,
      expiringTech: pending ? 0 : round(expiringPremium * 0.97, 500),
      expiringPremium: pending ? 0 : expiringPremium,
      renewalToTech: round(premium * 0.98, 500),
      renewalTech: round(premium * 0.99, 500),
      premium,
      lossRatio: pending ? null : Math.max(5, Math.min(95, a.lossRatio + int(-15, 15))),
    });
  });
}

// ---- Work queue -------------------------------------------------------------
const wq = [
  // From the brief: { id: 1, type: 'Submission Review', priority: 'High', account: 'Acme GmbH', due: '2025-09-10' }
  ['Ana Killian', 'Acme GmbH', 'Property', 'Submission Review', 'New', '2025-04-29', 'assigned'],
  [
    'Sam Masters',
    'NAMEX Tech Solutions',
    'Cyber Liability',
    'Underwriter Referral',
    'New',
    '2025-04-16',
    'assigned',
  ],
  [
    'Annalise Willis',
    'Maritime Logistics Corp',
    'Marine Cargo',
    'Underwriter Referral',
    'New',
    '2025-04-20',
    'assigned',
  ],
  [
    'Patrick Devenport',
    'GreenField Energy Ltd',
    'Environmental',
    'Loss Control Request',
    'New',
    '2025-04-16',
    'assigned',
  ],
  [
    'Ana Killian',
    'NorthStar Financial Group',
    'D&O Liability',
    'Underwriter Referral',
    'Pending Review',
    '2025-04-22',
    'assigned',
  ],
  [
    'Ana Killian',
    'Alliance Healthcare Systems',
    'Medical Malpractice',
    'Email',
    'Completed',
    '2025-04-28',
    'assigned',
  ],
  [
    'Me',
    'QuantumTech Industries',
    'Product Liability',
    'Email',
    'Completed',
    '2025-04-20',
    'assigned',
  ],
  [
    'Kate Johnson',
    'Harborview Hotels Group',
    'Property',
    'Renewal Review',
    'New',
    '2025-04-23',
    'assigned',
  ],
  [
    'Sam Masters',
    'Vertex Data Centers',
    'Cyber Liability',
    'Submission Review',
    'New',
    '2025-04-24',
    'assigned',
  ],
  [
    'Me',
    'Pinnacle Construction Co',
    'General Liability',
    'Quote Request',
    'Pending Review',
    '2025-04-25',
    'assigned',
  ],
  [
    'Annalise Willis',
    'Coastal Marine Services',
    'Marine Cargo',
    'Endorsement',
    'New',
    '2025-04-26',
    'assigned',
  ],
  [
    'Patrick Devenport',
    'Atlas Mining Corp',
    'Environmental',
    'Loss Control Request',
    'New',
    '2025-04-27',
    'assigned',
  ],
  [
    'Kate Johnson',
    'Redwood Pharma AG',
    'Product Liability',
    'Underwriter Referral',
    'Pending Review',
    '2025-04-14',
    'pending',
  ],
  [
    'Sam Masters',
    'Orion Aerospace Ltd',
    'Aviation Liability',
    'Quote Review',
    'Pending Review',
    '2025-04-15',
    'pending',
  ],
  [
    'Annalise Willis',
    'Silverline Retail Corp',
    'Property',
    'Renewal Review',
    'Pending Review',
    '2025-04-17',
    'pending',
  ],
  [
    'Me',
    'Lumen Media Holdings',
    'Professional Liability',
    'Quote Review',
    'Pending Review',
    '2025-04-18',
    'pending',
  ],
  [
    'Patrick Devenport',
    'Evergreen Agritech',
    'Environmental',
    'Loss Control Request',
    'Pending Review',
    '2025-04-19',
    'pending',
  ],
  [
    'Ana Killian',
    'Nova Biotech Labs',
    'Cyber Liability',
    'Submission Review',
    'Pending Review',
    '2025-04-21',
    'pending',
  ],
  [
    'Kate Johnson',
    'Granite Real Estate Trust',
    'Property',
    'Endorsement',
    'Pending Review',
    '2025-04-22',
    'pending',
  ],
  [
    'Sam Masters',
    'Sterling Auto Parts',
    'Product Liability',
    'Quote Review',
    'Pending Review',
    '2025-04-23',
    'pending',
  ],
  [
    'Annalise Willis',
    'Polaris Shipping AS',
    'Marine Cargo',
    'Underwriter Referral',
    'New',
    '2025-04-24',
    'referral',
  ],
  [
    'Kate Johnson',
    'BlueRiver Foods Inc',
    'Product Liability',
    'Underwriter Referral',
    'New',
    '2025-04-25',
    'referral',
  ],
  [
    'Ana Killian',
    'Crescent Hospitality',
    'General Liability',
    'Underwriter Referral',
    'Pending Review',
    '2025-04-26',
    'referral',
  ],
];
const addDays = (iso, days) =>
  new Date(Date.parse(iso) + days * 86_400_000).toISOString().slice(0, 10);
const workQueue = wq.map(([originator, account, line, type, status, created, queue], i) => ({
  id: i + 1,
  type,
  account,
  originator,
  line,
  status,
  created,
  queue,
  priority: i === 0 || (status === 'New' && type.includes('Referral')) ? 'High' : 'Normal',
  due: i === 0 ? '2025-09-10' : addDays(created, 14),
  accountId: accounts.find((a) => a.name === account)?.id ?? null,
}));

// ---- News -------------------------------------------------------------------
const news = [
  // From the brief
  {
    id: 1,
    title: 'Reinsurance rates trend up',
    source: 'MarketWatch',
    publishedAt: '2025-08-31T10:00:00Z',
    impact: 'warning',
  },
  {
    id: 2,
    title: 'Rate hardening in Cyber market - +15% YoY',
    source: 'Insurance Journal',
    publishedAt: '2025-09-04T09:00:00Z',
    impact: 'negative',
  },
  {
    id: 3,
    title: 'New capacity entering Marine market',
    source: 'Lloyd’s List',
    publishedAt: '2025-09-03T14:30:00Z',
    impact: 'warning',
  },
  {
    id: 4,
    title: 'Environmental regulatory changes in CA',
    source: 'Reuters',
    publishedAt: '2025-09-02T08:15:00Z',
    impact: 'info',
  },
  {
    id: 5,
    title: 'D&O pricing stabilises after two soft years',
    source: 'Artemis',
    publishedAt: '2025-08-20T11:00:00Z',
    impact: 'info',
  },
];

// ---- Portfolio goals --------------------------------------------------------
const goals = [
  {
    id: 1,
    kind: 'gauge',
    label: 'Portfolio loss ratio target',
    unit: '%',
    value: 48.2,
    target: 55,
    betterWhen: 'lower',
    scale: { min: 20, max: 90 },
    bands: [
      { from: 20, to: 51, tone: 'good' },
      { from: 51, to: 64, tone: 'warn' },
      { from: 64, to: 90, tone: 'bad' },
    ],
  },
  {
    id: 2,
    kind: 'gauge',
    label: 'Renewal retention',
    unit: '%',
    value: 88,
    targetRange: [85, 90],
    betterWhen: 'range',
    scale: { min: 60, max: 100 },
    bands: [
      { from: 60, to: 67, tone: 'bad' },
      { from: 67, to: 85, tone: 'warn' },
      { from: 85, to: 90, tone: 'good' },
      { from: 90, to: 100, tone: 'warn' },
    ],
  },
  {
    id: 3,
    kind: 'progress',
    label: 'New business target',
    unit: 'currency',
    value: 8100000,
    target: 12000000,
  },
  {
    id: 4,
    kind: 'progress',
    label: 'Annual GWP target',
    unit: 'currency',
    value: 28400000,
    target: 42000000,
  },
];

// ---- Account-level detail collections --------------------------------------
const alerts = [];
const winnability = [];
const recommendations = [];
const messages = [];
const metrics = [];
let alertId = 1,
  recId = 1,
  msgId = 1;
const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Now'];
for (const a of accounts) {
  const isM = a === maritime;
  if (isM) {
    alerts.push(
      {
        id: alertId++,
        accountId: a.id,
        title: 'Marine Survey Required',
        detail: 'Scheduled for 06/12/2025',
        action: 'Review details link',
      },
      {
        id: alertId++,
        accountId: a.id,
        title: 'Loss Control Complete',
        detail: 'Last inspection: 02/15/2025',
        action: 'View report',
      },
      {
        id: alertId++,
        accountId: a.id,
        title: 'Claims Review Required',
        detail: '3 open claims // $245,000 TTL',
        action: 'View claims',
      },
    );
  } else {
    const n = int(0, 3);
    const pool = [
      {
        title: 'Loss Run Update Needed',
        detail: 'Last received: 01/10/2025',
        action: 'Request loss runs',
      },
      {
        title: 'Broker Meeting Scheduled',
        detail: `With ${a.broker} on 05/02/2025`,
        action: 'Open agenda',
      },
      {
        title: 'Claims Review Required',
        detail: `${int(1, 5)} open claims`,
        action: 'View claims',
      },
      { title: 'Inspection Overdue', detail: 'Due 03/31/2025', action: 'Schedule inspection' },
    ].sort(() => rnd() - 0.5);
    pool.slice(0, n).forEach((p) => alerts.push({ id: alertId++, accountId: a.id, ...p }));
  }
  const score = a.winnability;
  const hist = isM
    ? [70, 74, 72, 79, 82]
    : months.map((_, i) => Math.max(15, Math.min(98, score - (4 - i) * int(0, 4) + int(-3, 3))));
  hist[hist.length - 1] = score;
  winnability.push({
    id: a.id,
    accountId: a.id,
    score,
    history: months.map((label, i) => ({ label, score: hist[i] })),
    marketAverage: isM ? 68 : int(55, 72),
    topCompetitor: isM ? 88 : int(70, 92),
    increasing: isM
      ? [
          { label: 'Brokers relationship', impact: 28 },
          { label: 'Loss history', impact: 22 },
          { label: 'Industry growth', impact: 16 },
          { label: 'Multiline opportunity', impact: 11 },
        ]
      : [
          { label: 'Brokers relationship', impact: int(15, 30) },
          { label: 'Loss history', impact: int(8, 22) },
          { label: 'Industry growth', impact: int(5, 15) },
        ],
    decreasing: isM
      ? [
          { label: 'Premium pricing', impact: -24 },
          { label: 'Total exposure', impact: -18 },
          { label: 'Loss ratio trend', impact: -13 },
          { label: 'Market competition', impact: -5 },
        ]
      : [
          { label: 'Premium pricing', impact: -int(10, 25) },
          { label: 'Market competition', impact: -int(3, 12) },
        ],
  });
  if (isM) {
    recommendations.push(
      {
        id: recId++,
        accountId: a.id,
        title: 'Offer 5% premium discount in exchange for 3-year commitment',
        description:
          'Historical win rate increases 24% with multi-year commitments. Current pricing is 12% above market average. This approach would strengthen retention while maintaining adequate profitability.',
        applied: false,
      },
      {
        id: recId++,
        accountId: a.id,
        title: 'Propose risk control services for cargo handling procedures',
        description:
          'Can potentially reduce loss ratio by 15-20% based on similar maritime accounts in your portfolio. Specific focus on loading/unloading operations would address the most frequent claim scenarios.',
        applied: false,
      },
    );
  } else {
    recommendations.push({
      id: recId++,
      accountId: a.id,
      title: 'Bundle a multi-line renewal offer',
      description: `Accounts in ${a.type} with 2+ lines renew 18% more often. Consider presenting a package with ${a.broker}.`,
      applied: false,
    });
  }
  const prev = isM ? 109430000 : round(a.premium * (0.85 + rnd() * 0.2), 1000);
  metrics.push({
    id: a.id,
    accountId: a.id,
    premiumPrevYear: prev,
    premiumCurrentYear: isM ? 123000000 : a.premium,
    premiumTarget: isM ? 150000000 : round(a.premium * 1.2, 1000),
    lossRatioTarget: isM ? 42 : 45,
  });
  if (isM) {
    messages.push(
      {
        id: msgId++,
        accountId: a.id,
        subject: 'Policy Renewal - Auto Insurance 5/15/25',
        from: 'Michael Roberts',
        sentAt: '2025-04-05T10:12:00Z',
        status: 'new',
        attachments: 3,
        body: "Hello Arthur, I'm reaching out regarding the upcoming auto policy renewal for Real Estate Group, LLC. The current policy expires on 6/30/2024. Would you like to review coverage options before proceeding with the renewal? I've attached the current policy details and premium breakdown for your reference.",
      },
      {
        id: msgId++,
        accountId: a.id,
        subject: 'New Quote Request - Workers Comp Insurance',
        from: 'Sarah Chen',
        sentAt: '2025-04-05T08:40:00Z',
        status: 'new',
        attachments: 3,
        body: "Hi Arthur, Real Estate Group has expressed interest in adding workers compensation coverage to their insurance portfolio. I've completed the initial risk assessment based on the payroll data they shared last week.",
      },
      {
        id: msgId++,
        accountId: a.id,
        subject: 'Fwd: New Submission - BPM Real Estate - EFF 4/1/24',
        from: 'Joshua Dunmire',
        sentAt: '2025-03-25T15:00:00Z',
        status: 'responded',
        attachments: 0,
        body: 'Arthur, attached please find our submission for the above mentioned applicant. We have included the loss runs for the last five years.',
      },
      {
        id: msgId++,
        accountId: a.id,
        subject: 'New Business: BPM Real Estate Group, LLC',
        from: 'Isabel Kreller',
        sentAt: '2025-02-28T09:30:00Z',
        status: 'read',
        attachments: 5,
        body: "Hello Arthur, I am pleased to present you with a submission on this client's upcoming renewal. Please let me know if you need anything else.",
      },
    );
  } else {
    const n = int(1, 3);
    const subjects = [
      `Renewal questions - ${a.line}`,
      `Updated loss runs for ${a.name}`,
      `Quote follow-up - ${a.name}`,
      `Endorsement request - ${a.line}`,
    ];
    const senders = [
      'Michael Roberts',
      'Sarah Chen',
      'Joshua Dunmire',
      'Isabel Kreller',
      'Olivia Grant',
    ];
    for (let i = 0; i < n; i++) {
      messages.push({
        id: msgId++,
        accountId: a.id,
        subject: subjects[i],
        from: pick(senders),
        sentAt: `2025-0${int(2, 4)}-${String(int(1, 28)).padStart(2, '0')}T10:00:00Z`,
        status: pick(['new', 'read', 'responded']),
        attachments: int(0, 4),
        body: `Hello Arthur, following up on ${a.name}. Please find the latest details attached and let us know how you would like to proceed.`,
      });
    }
  }
}

const db = {
  me: { id: 1, firstName: 'Arthur', lastName: 'Reed', email: 'arthur.reed@example.com' },
  accounts,
  policies,
  workQueue,
  news,
  goals,
  alerts,
  winnability,
  recommendations,
  metrics,
  messages,
  replies: [],
};
const out = process.argv[2] ?? fileURLToPath(new URL('./seed.json', import.meta.url));
writeFileSync(out, JSON.stringify(db, null, 2) + '\n');
console.log(
  'accounts',
  accounts.length,
  'policies',
  policies.length,
  'workQueue',
  workQueue.length,
  'messages',
  messages.length,
);
