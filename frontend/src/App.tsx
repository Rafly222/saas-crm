import { useEffect, useState } from 'react';
import { AuthState, NavTab } from './types/crm';
import { loadAuthState, saveAuthState } from './lib/api';
import { AuthScreen } from './components/AuthScreen';
import { AppLayout } from './components/AppLayout';

export function App() {
  const [auth, setAuth] = useState<AuthState | null>(() => loadAuthState());
  const [activeTab, setActiveTab] = useState<NavTab>('analytics');

  useEffect(() => {
    saveAuthState(auth);
  }, [auth]);

  if (!auth) {
    return (
      <AuthScreen
        onAuth={(state) => {
          setAuth(state);
          setActiveTab('analytics');
        }}
      />
    );
  }

  const handleSwitchTenant = (tenantId: string) => {
    setAuth((prev) => (prev ? { ...prev, activeTenantId: tenantId } : prev));
    setActiveTab('analytics');
  };

  return (
    <AppLayout
      auth={auth}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      onSwitchTenant={handleSwitchTenant}
      onLogout={() => setAuth(null)}
    >
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-8 text-center">
        <p className="text-sm text-slate-300 font-medium">
          Modul <span className="text-indigo-400 capitalize">{activeTab}</span>{' '}
          siap dibangun pada Issue #10 &amp; #11.
        </p>
      </div>
    </AppLayout>
  );
}

export default App;
