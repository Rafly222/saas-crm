import React, { useState } from 'react';
import {
  BarChart3,
  Building2,
  CreditCard,
  Kanban,
  LogOut,
  Menu,
  Shield,
  Users,
  X,
} from 'lucide-react';
import { AuthState, NavTab, Role } from '../types/crm';

interface AppLayoutProps {
  auth: AuthState;
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  onSwitchTenant: (tenantId: string) => void;
  onLogout: () => void;
  children: React.ReactNode;
}

const ROLE_STYLES: Record<Role, string> = {
  OWNER: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  ADMIN: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30',
  SALES_REP: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30',
  VIEWER: 'bg-slate-500/15 text-slate-300 border-slate-500/30',
};

const NAV_ITEMS: {
  id: NavTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  allowedRoles: Role[];
}[] = [
  {
    id: 'analytics',
    label: 'Analytics',
    icon: BarChart3,
    allowedRoles: ['OWNER', 'ADMIN', 'SALES_REP', 'VIEWER'],
  },
  {
    id: 'pipeline',
    label: 'Pipeline',
    icon: Kanban,
    allowedRoles: ['OWNER', 'ADMIN', 'SALES_REP', 'VIEWER'],
  },
  {
    id: 'leads',
    label: 'Leads',
    icon: Users,
    allowedRoles: ['OWNER', 'ADMIN', 'SALES_REP', 'VIEWER'],
  },
  {
    id: 'team',
    label: 'Team & RBAC',
    icon: Shield,
    allowedRoles: ['OWNER', 'ADMIN'],
  },
  {
    id: 'billing',
    label: 'Billing',
    icon: CreditCard,
    allowedRoles: ['OWNER'],
  },
];

export const AppLayout: React.FC<AppLayoutProps> = ({
  auth,
  activeTab,
  onSelectTab,
  onSwitchTenant,
  onLogout,
  children,
}) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const activeMembership =
    auth.user.memberships.find((m) => m.tenantId === auth.activeTenantId) ||
    auth.user.memberships[0];
  const role: Role = activeMembership?.role || 'VIEWER';

  const visibleNav = NAV_ITEMS.filter((item) => item.allowedRoles.includes(role));

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex">
      {/* Mobile backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/60 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-slate-900 border-r border-slate-800 flex flex-col transition-transform lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-16 px-5 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-500/20 border border-indigo-400/40 flex items-center justify-center text-indigo-400">
              <Building2 className="w-4 h-4" />
            </div>
            <div>
              <div className="font-bold text-sm text-white leading-none">
                SaaS CRM
              </div>
              <div className="text-[10px] text-slate-400 mt-0.5">
                {auth.isDemo ? 'DEMO MODE' : 'LIVE API'}
              </div>
            </div>
          </div>
          <button
            className="lg:hidden text-slate-400 hover:text-white"
            onClick={() => setSidebarOpen(false)}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tenant Switcher */}
        <div className="p-4 border-b border-slate-800">
          <label className="block text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-1.5">
            Workspace (Tenant)
          </label>
          <select
            value={activeMembership?.tenantId || ''}
            onChange={(e) => onSwitchTenant(e.target.value)}
            className="w-full rounded-lg bg-slate-950 border border-slate-800 px-2.5 py-2 text-xs text-slate-100 focus:outline-none focus:border-indigo-500"
          >
            {auth.user.memberships.map((m) => (
              <option key={m.tenantId} value={m.tenantId}>
                {m.tenantName} ({m.role})
              </option>
            ))}
          </select>
          <div className="mt-2 flex items-center justify-between">
            <span className="text-[11px] text-slate-500">Role aktif</span>
            <span
              className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${ROLE_STYLES[role]}`}
            >
              {role}
            </span>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-3 space-y-1">
          {visibleNav.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  onSelectTab(item.id);
                  setSidebarOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition ${
                  active
                    ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/30'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/60 border border-transparent'
                }`}
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* User Footer */}
        <div className="p-4 border-t border-slate-800">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="text-xs font-semibold text-white truncate">
                {auth.user.name}
              </div>
              <div className="text-[11px] text-slate-400 truncate">
                {auth.user.email}
              </div>
            </div>
            <button
              onClick={onLogout}
              title="Logout"
              className="p-2 rounded-lg text-slate-400 hover:text-rose-300 hover:bg-rose-500/10 transition"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 px-4 sm:px-6 border-b border-slate-800 bg-slate-950/80 backdrop-blur flex items-center justify-between sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <button
              className="lg:hidden p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-base sm:text-lg font-semibold text-white capitalize">
                {activeTab === 'team' ? 'Team & RBAC' : activeTab}
              </h1>
              <p className="text-[11px] text-slate-400 hidden sm:block">
                {activeMembership?.tenantName} • Isolasi tenantId:{' '}
                <code className="text-indigo-300">
                  {activeMembership?.tenantSlug}
                </code>
              </p>
            </div>
          </div>
          {auth.isDemo && (
            <span className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-300 border border-emerald-500/30">
              Mode Demo Interaktif
            </span>
          )}
        </header>

        <main className="flex-1 p-4 sm:p-6 overflow-x-hidden">{children}</main>
      </div>
    </div>
  );
};
