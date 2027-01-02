import { Building2, CheckCircle2, Layers, ShieldCheck } from 'lucide-react';

export default function App() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-6">
      <div className="max-w-xl w-full rounded-2xl border border-slate-800 bg-slate-900/80 p-8 shadow-2xl space-y-6">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-cyan-500/15 border border-cyan-500/30 text-cyan-400 flex items-center justify-center">
            <Layers className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-white">VortexCRM</h1>
            <p className="text-xs text-slate-400">Multi-Tenant SaaS CRM & Sales Pipeline</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 space-y-1">
            <Building2 className="w-4 h-4 text-cyan-400" />
            <div className="font-semibold text-white">Multi-Tenant</div>
            <div className="text-slate-400">Isolasi data ketat</div>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 space-y-1">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <div className="font-semibold text-white">4-Role RBAC</div>
            <div className="text-slate-400">Owner, Admin, Sales, Viewer</div>
          </div>
          <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 space-y-1">
            <CheckCircle2 className="w-4 h-4 text-indigo-400" />
            <div className="font-semibold text-white">Issue #1 Ready</div>
            <div className="text-slate-400">NestJS + React TS</div>
          </div>
        </div>
      </div>
    </div>
  );
}
