import { useEffect, useState } from 'react';
import { AuthState, Deal, Lead, LeadStatus, NavTab, PipelineStage, Role } from './types/crm';
import { loadAuthState, saveAuthState } from './lib/api';
import {
  INITIAL_DEMO_LEADS,
  INITIAL_DEMO_PIPELINE,
} from './lib/demoData';
import { AuthScreen } from './components/AuthScreen';
import { AppLayout } from './components/AppLayout';
import { KanbanBoard } from './components/KanbanBoard';
import { LeadsTable } from './components/LeadsTable';

export function App() {
  const [auth, setAuth] = useState<AuthState | null>(() => loadAuthState());
  const [activeTab, setActiveTab] = useState<NavTab>('pipeline');
  const [leads, setLeads] = useState<Lead[]>(INITIAL_DEMO_LEADS);
  const [stages, setStages] = useState<PipelineStage[]>(INITIAL_DEMO_PIPELINE);

  useEffect(() => {
    saveAuthState(auth);
  }, [auth]);

  if (!auth) {
    return (
      <AuthScreen
        onAuth={(state) => {
          setAuth(state);
          setActiveTab('pipeline');
        }}
      />
    );
  }

  const activeMembership =
    auth.user.memberships.find((m) => m.tenantId === auth.activeTenantId) ||
    auth.user.memberships[0];
  const role: Role = activeMembership?.role || 'VIEWER';

  const handleMoveDeal = (dealId: string, fromStageId: string, toStageId: string) => {
    setStages((prev) => {
      const fromStage = prev.find((s) => s.id === fromStageId);
      const deal = fromStage?.deals.find((d) => d.id === dealId);
      if (!deal) return prev;
      return prev.map((stage) => {
        if (stage.id === fromStageId) {
          return { ...stage, deals: stage.deals.filter((d) => d.id !== dealId) };
        }
        if (stage.id === toStageId) {
          return {
            ...stage,
            deals: [{ ...deal, stageId: toStageId }, ...stage.deals],
          };
        }
        return stage;
      });
    });
  };

  const handleAddDeal = (deal: Omit<Deal, 'id'>) => {
    const newDeal: Deal = { ...deal, id: `deal-${Date.now()}` };
    setStages((prev) =>
      prev.map((stage) =>
        stage.id === deal.stageId
          ? { ...stage, deals: [newDeal, ...stage.deals] }
          : stage
      )
    );
  };

  const handleDeleteDeal = (dealId: string, stageId: string) => {
    setStages((prev) =>
      prev.map((stage) =>
        stage.id === stageId
          ? { ...stage, deals: stage.deals.filter((d) => d.id !== dealId) }
          : stage
      )
    );
  };

  const handleAddLead = (lead: Omit<Lead, 'id' | 'createdAt'>) => {
    const newLead: Lead = {
      ...lead,
      id: `lead-${Date.now()}`,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setLeads((prev) => [newLead, ...prev]);
  };

  const handleUpdateLeadStatus = (leadId: string, status: LeadStatus) => {
    setLeads((prev) =>
      prev.map((l) => (l.id === leadId ? { ...l, status } : l))
    );
  };

  const handleDeleteLead = (leadId: string) => {
    setLeads((prev) => prev.filter((l) => l.id !== leadId));
  };

  const handleSwitchTenant = (tenantId: string) => {
    setAuth((prev) => (prev ? { ...prev, activeTenantId: tenantId } : prev));
    setActiveTab('pipeline');
  };

  return (
    <AppLayout
      auth={auth}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      onSwitchTenant={handleSwitchTenant}
      onLogout={() => setAuth(null)}
    >
      {activeTab === 'pipeline' && (
        <KanbanBoard
          stages={stages}
          role={role}
          onMoveDeal={handleMoveDeal}
          onAddDeal={handleAddDeal}
          onDeleteDeal={handleDeleteDeal}
        />
      )}
      {activeTab === 'leads' && (
        <LeadsTable
          leads={leads}
          role={role}
          onAddLead={handleAddLead}
          onUpdateStatus={handleUpdateLeadStatus}
          onDeleteLead={handleDeleteLead}
        />
      )}
      {activeTab !== 'pipeline' && activeTab !== 'leads' && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-8 text-center">
          <p className="text-sm text-slate-300 font-medium">
            Modul <span className="text-indigo-400 capitalize">{activeTab}</span>{' '}
            akan ditambahkan pada Issue #11.
          </p>
        </div>
      )}
    </AppLayout>
  );
}

export default App;
