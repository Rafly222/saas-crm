export type Role = 'OWNER' | 'ADMIN' | 'SALES_REP' | 'VIEWER';

export type NavTab = 'analytics' | 'pipeline' | 'leads' | 'team' | 'billing';

export interface TenantMembership {
  tenantId: string;
  tenantName: string;
  tenantSlug: string;
  role: Role;
}

export interface User {
  id: string;
  name: string;
  email: string;
  memberships: TenantMembership[];
}

export interface AuthState {
  token: string;
  user: User;
  activeTenantId: string;
  isDemo: boolean;
}

export type LeadStatus = 'NEW' | 'CONTACTED' | 'QUALIFIED' | 'LOST';

export interface Lead {
  id: string;
  name: string;
  email: string;
  company: string;
  phone?: string;
  source: string;
  status: LeadStatus;
  value: number;
  createdAt: string;
}

export interface Deal {
  id: string;
  title: string;
  company: string;
  value: number;
  stageId: string;
  ownerName: string;
  expectedCloseDate?: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
}

export interface PipelineStage {
  id: string;
  name: string;
  order: number;
  color: string;
  deals: Deal[];
}

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: Role;
  joinedAt: string;
}

export interface AnalyticsOverview {
  totalPipelineValue: number;
  wonRevenue: number;
  winRate: number;
  activeLeads: number;
  openDeals: number;
  cacheHit: boolean;
  monthlyRevenue: { month: string; revenue: number; target: number }[];
  dealsByStage: { stage: string; count: number; value: number }[];
}

export type PlanTier = 'FREE' | 'PRO' | 'ENTERPRISE';

export interface Subscription {
  id: string;
  plan: PlanTier;
  status: 'ACTIVE' | 'PAST_DUE' | 'CANCELED';
  currentPeriodEnd: string;
  seatsUsed: number;
  seatsLimit: number;
}
