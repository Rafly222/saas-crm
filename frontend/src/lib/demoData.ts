import {
  AnalyticsOverview,
  AuthState,
  Lead,
  PipelineStage,
  Subscription,
  TeamMember,
} from '../types/crm';

export const DEMO_AUTH: AuthState = {
  token: 'demo-jwt-token',
  activeTenantId: 'tenant-acme',
  isDemo: true,
  user: {
    id: 'user-rafly',
    name: 'Moch. Rafly Ramadhani',
    email: 'rafly@acmecorp.id',
    memberships: [
      {
        tenantId: 'tenant-acme',
        tenantName: 'Acme Corp Indonesia',
        tenantSlug: 'acme-corp',
        role: 'OWNER',
      },
      {
        tenantId: 'tenant-nusantara',
        tenantName: 'Nusantara Cloud Labs',
        tenantSlug: 'nusantara-cloud',
        role: 'SALES_REP',
      },
    ],
  },
};

export const INITIAL_DEMO_LEADS: Lead[] = [
  {
    id: 'lead-1',
    name: 'Budi Santoso',
    email: 'budi@sinarmas-tech.co.id',
    company: 'Sinar Mas Tech',
    phone: '+62 812-3456-7890',
    source: 'Website Inbound',
    status: 'QUALIFIED',
    value: 120000000,
    createdAt: '2026-12-20',
  },
  {
    id: 'lead-2',
    name: 'Siti Aminah',
    email: 'siti@mandiri-digital.id',
    company: 'Mandiri Digital',
    phone: '+62 813-9876-5432',
    source: 'LinkedIn Ads',
    status: 'CONTACTED',
    value: 85000000,
    createdAt: '2026-12-24',
  },
  {
    id: 'lead-3',
    name: 'Andi Wijaya',
    email: 'andi@karya-logistik.com',
    company: 'Karya Logistik',
    phone: '+62 811-2233-4455',
    source: 'Referral',
    status: 'NEW',
    value: 45000000,
    createdAt: '2026-12-29',
  },
  {
    id: 'lead-4',
    name: 'Dewi Lestari',
    email: 'dewi@hijau-energi.id',
    company: 'Hijau Energi',
    source: 'Webinar',
    status: 'QUALIFIED',
    value: 210000000,
    createdAt: '2026-12-18',
  },
  {
    id: 'lead-5',
    name: 'Rendra Pratama',
    email: 'rendra@bintang-retail.com',
    company: 'Bintang Retail',
    source: 'Cold Email',
    status: 'LOST',
    value: 30000000,
    createdAt: '2026-12-11',
  },
];

export const INITIAL_DEMO_PIPELINE: PipelineStage[] = [
  {
    id: 'stage-qual',
    name: 'Qualification',
    order: 1,
    color: '#6366f1',
    deals: [
      {
        id: 'deal-1',
        title: 'CRM Rollout 50 Seats',
        company: 'Karya Logistik',
        value: 45000000,
        stageId: 'stage-qual',
        ownerName: 'Rafly',
        expectedCloseDate: '2027-01-25',
        priority: 'MEDIUM',
      },
      {
        id: 'deal-2',
        title: 'Sales Analytics Add-on',
        company: 'Mandiri Digital',
        value: 85000000,
        stageId: 'stage-qual',
        ownerName: 'Nadia',
        expectedCloseDate: '2027-02-02',
        priority: 'HIGH',
      },
    ],
  },
  {
    id: 'stage-prop',
    name: 'Proposal',
    order: 2,
    color: '#0ea5e9',
    deals: [
      {
        id: 'deal-3',
        title: 'Enterprise Multi-Branch CRM',
        company: 'Sinar Mas Tech',
        value: 120000000,
        stageId: 'stage-prop',
        ownerName: 'Rafly',
        expectedCloseDate: '2027-01-19',
        priority: 'HIGH',
      },
    ],
  },
  {
    id: 'stage-neg',
    name: 'Negotiation',
    order: 3,
    color: '#f59e0b',
    deals: [
      {
        id: 'deal-4',
        title: 'Annual SaaS License',
        company: 'Hijau Energi',
        value: 210000000,
        stageId: 'stage-neg',
        ownerName: 'Dimas',
        expectedCloseDate: '2027-01-14',
        priority: 'HIGH',
      },
    ],
  },
  {
    id: 'stage-won',
    name: 'Closed Won',
    order: 4,
    color: '#10b981',
    deals: [
      {
        id: 'deal-5',
        title: 'Q4 Starter Pack',
        company: 'Mitra Finansial',
        value: 95000000,
        stageId: 'stage-won',
        ownerName: 'Rafly',
        expectedCloseDate: '2026-12-28',
        priority: 'LOW',
      },
    ],
  },
];

export const INITIAL_DEMO_TEAM: TeamMember[] = [
  {
    id: 'tm-1',
    name: 'Moch. Rafly Ramadhani',
    email: 'rafly@acmecorp.id',
    role: 'OWNER',
    joinedAt: '2026-10-01',
  },
  {
    id: 'tm-2',
    name: 'Nadia Putri',
    email: 'nadia@acmecorp.id',
    role: 'ADMIN',
    joinedAt: '2026-10-12',
  },
  {
    id: 'tm-3',
    name: 'Dimas Kurniawan',
    email: 'dimas@acmecorp.id',
    role: 'SALES_REP',
    joinedAt: '2026-11-03',
  },
  {
    id: 'tm-4',
    name: 'Rina Marlina',
    email: 'rina@acmecorp.id',
    role: 'VIEWER',
    joinedAt: '2026-12-01',
  },
];

export const INITIAL_DEMO_ANALYTICS: AnalyticsOverview = {
  totalPipelineValue: 460000000,
  wonRevenue: 95000000,
  winRate: 64.2,
  activeLeads: 4,
  openDeals: 4,
  cacheHit: true,
  monthlyRevenue: [
    { month: 'Jul', revenue: 42, target: 50 },
    { month: 'Agu', revenue: 58, target: 55 },
    { month: 'Sep', revenue: 64, target: 60 },
    { month: 'Okt', revenue: 72, target: 70 },
    { month: 'Nov', revenue: 88, target: 80 },
    { month: 'Des', revenue: 95, target: 90 },
  ],
  dealsByStage: [
    { stage: 'Qualification', count: 2, value: 130 },
    { stage: 'Proposal', count: 1, value: 120 },
    { stage: 'Negotiation', count: 1, value: 210 },
    { stage: 'Closed Won', count: 1, value: 95 },
  ],
};

export const INITIAL_DEMO_SUBSCRIPTION: Subscription = {
  id: 'sub-acme-01',
  plan: 'PRO',
  status: 'ACTIVE',
  currentPeriodEnd: '2027-02-01',
  seatsUsed: 4,
  seatsLimit: 15,
};

export function formatIDR(value: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(value);
}
