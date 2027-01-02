import React, { useState } from 'react';
import { Building2, Lock, Mail, ShieldCheck, Sparkles, User } from 'lucide-react';
import { AuthState } from '../types/crm';
import { apiRequest } from '../lib/api';
import { DEMO_AUTH } from '../lib/demoData';

interface AuthScreenProps {
  onAuth: (state: AuthState) => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({ onAuth }) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [tenantName, setTenantName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (mode === 'register') {
        const res = await apiRequest<{
          access_token: string;
          user: AuthState['user'];
          tenantId?: string;
        }>('/auth/register', {
          method: 'POST',
          body: JSON.stringify({ name, email, password, tenantName }),
        });
        const firstTenant =
          res.tenantId || res.user?.memberships?.[0]?.tenantId || '';
        onAuth({
          token: res.access_token,
          user: res.user,
          activeTenantId: firstTenant,
          isDemo: false,
        });
      } else {
        const res = await apiRequest<{
          access_token: string;
          user: AuthState['user'];
        }>('/auth/login', {
          method: 'POST',
          body: JSON.stringify({ email, password }),
        });
        const firstTenant = res.user?.memberships?.[0]?.tenantId || '';
        onAuth({
          token: res.access_token,
          user: res.user,
          activeTenantId: firstTenant,
          isDemo: false,
        });
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? `${err.message} — Gunakan tombol "Masuk Mode Demo" jika backend belum berjalan.`
          : 'Gagal terhubung ke server.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex">
      {/* Left branding panel */}
      <div className="hidden lg:flex lg:w-1/2 flex-col justify-between p-12 bg-gradient-to-br from-slate-900 via-indigo-950/60 to-slate-950 border-r border-slate-800/80">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-500/20 border border-indigo-400/40 flex items-center justify-center text-indigo-400">
            <Building2 className="w-5 h-5" />
          </div>
          <div>
            <div className="font-bold tracking-tight text-lg text-white">
              SaaS CRM
            </div>
            <div className="text-xs text-slate-400">
              Multi-Tenant Sales Pipeline
            </div>
          </div>
        </div>

        <div className="space-y-6 max-w-md">
          <h1 className="text-4xl font-bold tracking-tight text-white leading-tight">
            Isolasi data ketat, pipeline cepat, RBAC 4 role.
          </h1>
          <p className="text-slate-400 leading-relaxed">
            Platform CRM multi-perusahaan untuk mengelola leads, papan Kanban
            sales pipeline, analitik revenue real-time, dan simulasi webhook
            pembayaran.
          </p>
          <div className="grid grid-cols-2 gap-3 pt-2">
            {[
              { label: 'Multi-Tenant', desc: 'Isolasi per tenantId' },
              { label: '4-Role RBAC', desc: 'Owner, Admin, Sales, Viewer' },
              { label: 'Kanban Deals', desc: 'Tahapan fleksibel' },
              { label: 'HMAC Webhook', desc: 'Simulasi billing SaaS' },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-xl bg-slate-900/70 border border-slate-800 p-3.5"
              >
                <div className="flex items-center gap-1.5 text-sm font-semibold text-indigo-300">
                  <ShieldCheck className="w-4 h-4" />
                  {item.label}
                </div>
                <div className="text-xs text-slate-400 mt-1">{item.desc}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="text-xs text-slate-500">
          Built with NestJS, Prisma, PostgreSQL, React, TypeScript &amp; Recharts.
        </div>
      </div>

      {/* Right form panel */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md space-y-6">
          <div className="space-y-2 text-center lg:text-left">
            <h2 className="text-2xl font-bold text-white">
              {mode === 'login' ? 'Masuk ke Workspace' : 'Buat Workspace Baru'}
            </h2>
            <p className="text-sm text-slate-400">
              {mode === 'login'
                ? 'Akses pipeline & data pelanggan perusahaan Anda.'
                : 'Daftar sebagai OWNER dan buat tenant pertama Anda.'}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-900 border border-slate-800">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
              }}
              className={`py-2 text-sm font-medium rounded-lg transition ${
                mode === 'login'
                  ? 'bg-indigo-600 text-white shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError('');
              }}
              className={`py-2 text-sm font-medium rounded-lg transition ${
                mode === 'register'
                  ? 'bg-indigo-600 text-white shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Register
            </button>
          </div>

          {error && (
            <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs text-rose-200 leading-relaxed">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Nama Lengkap
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Moch. Rafly Ramadhani"
                      className="w-full rounded-xl bg-slate-900 border border-slate-800 pl-10 pr-3 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Nama Perusahaan (Tenant)
                  </label>
                  <div className="relative">
                    <Building2 className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                    <input
                      type="text"
                      required
                      value={tenantName}
                      onChange={(e) => setTenantName(e.target.value)}
                      placeholder="Acme Corp Indonesia"
                      className="w-full rounded-xl bg-slate-900 border border-slate-800 pl-10 pr-3 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>
              </>
            )}

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="rafly@demo.com"
                  className="w-full rounded-xl bg-slate-900 border border-slate-800 pl-10 pr-3 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimal 6 karakter"
                  className="w-full rounded-xl bg-slate-900 border border-slate-800 pl-10 pr-3 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white font-semibold py-2.5 text-sm transition"
            >
              {loading
                ? 'Memproses...'
                : mode === 'login'
                ? 'Masuk'
                : 'Daftar & Buat Tenant'}
            </button>
          </form>

          <div className="relative py-1">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-800" />
            </div>
            <div className="relative flex justify-center text-xs">
              <span className="bg-slate-950 px-3 text-slate-500">atau</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onAuth(DEMO_AUTH)}
            className="w-full flex items-center justify-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 font-medium py-2.5 text-sm transition"
          >
            <Sparkles className="w-4 h-4" />
            Masuk Mode Demo (2 Workspace + Data Siap Pakai)
          </button>
        </div>
      </div>
    </div>
  );
};
