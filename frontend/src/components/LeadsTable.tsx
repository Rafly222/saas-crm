import React, { useMemo, useState } from 'react';
import { Plus, Search, Trash2, X } from 'lucide-react';
import { Lead, LeadStatus, Role } from '../types/crm';
import { formatIDR } from '../lib/demoData';

interface LeadsTableProps {
  leads: Lead[];
  role: Role;
  onAddLead: (lead: Omit<Lead, 'id' | 'createdAt'>) => void;
  onUpdateStatus: (leadId: string, status: LeadStatus) => void;
  onDeleteLead: (leadId: string) => void;
}

const STATUS_STYLE: Record<LeadStatus, string> = {
  NEW: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
  CONTACTED: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  QUALIFIED: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  LOST: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
};

export const LeadsTable: React.FC<LeadsTableProps> = ({
  leads,
  role,
  onAddLead,
  onUpdateStatus,
  onDeleteLead,
}) => {
  const canEdit = role === 'OWNER' || role === 'ADMIN' || role === 'SALES_REP';
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | LeadStatus>('ALL');
  const [showModal, setShowModal] = useState(false);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [source, setSource] = useState('Website Inbound');
  const [value, setValue] = useState('45000000');

  const filtered = useMemo(() => {
    return leads.filter((lead) => {
      const matchStatus =
        statusFilter === 'ALL' || lead.status === statusFilter;
      const q = search.trim().toLowerCase();
      const matchSearch =
        !q ||
        lead.name.toLowerCase().includes(q) ||
        lead.company.toLowerCase().includes(q) ||
        lead.email.toLowerCase().includes(q);
      return matchStatus && matchSearch;
    });
  }, [leads, search, statusFilter]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !company.trim()) return;
    onAddLead({
      name: name.trim(),
      email: email.trim(),
      company: company.trim(),
      source,
      status: 'NEW',
      value: Number(value) || 0,
    });
    setName('');
    setEmail('');
    setCompany('');
    setValue('45000000');
    setShowModal(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-white">Manajemen Leads</h2>
          <p className="text-xs text-slate-400">
            Menampilkan {filtered.length} dari {leads.length} leads terisolasi di workspace ini.
          </p>
        </div>
        {canEdit && (
          <button
            onClick={() => setShowModal(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 px-4 py-2 text-xs font-semibold text-white transition"
          >
            <Plus className="w-4 h-4" />
            Tambah Lead
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama, email, atau perusahaan..."
            className="w-full rounded-xl bg-slate-900 border border-slate-800 pl-9 pr-3 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) =>
            setStatusFilter(e.target.value as 'ALL' | LeadStatus)
          }
          className="rounded-xl bg-slate-900 border border-slate-800 px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
        >
          <option value="ALL">Semua Status</option>
          <option value="NEW">NEW</option>
          <option value="CONTACTED">CONTACTED</option>
          <option value="QUALIFIED">QUALIFIED</option>
          <option value="LOST">LOST</option>
        </select>
      </div>

      {/* Table */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-800 text-[11px] uppercase tracking-wider text-slate-400 bg-slate-900">
            <tr>
              <th className="px-4 py-3">Kontak</th>
              <th className="px-4 py-3">Perusahaan</th>
              <th className="px-4 py-3">Sumber</th>
              <th className="px-4 py-3">Estimasi Nilai</th>
              <th className="px-4 py-3">Status</th>
              {(role === 'OWNER' || role === 'ADMIN') && (
                <th className="px-4 py-3 text-right">Aksi</th>
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/80">
            {filtered.map((lead) => (
              <tr key={lead.id} className="hover:bg-slate-800/30 transition">
                <td className="px-4 py-3">
                  <div className="font-medium text-white">{lead.name}</div>
                  <div className="text-xs text-slate-400">{lead.email}</div>
                </td>
                <td className="px-4 py-3 text-slate-300">{lead.company}</td>
                <td className="px-4 py-3 text-xs text-slate-400">
                  {lead.source}
                </td>
                <td className="px-4 py-3 font-medium text-indigo-300">
                  {formatIDR(lead.value)}
                </td>
                <td className="px-4 py-3">
                  {canEdit ? (
                    <select
                      value={lead.status}
                      onChange={(e) =>
                        onUpdateStatus(lead.id, e.target.value as LeadStatus)
                      }
                      className={`text-[11px] font-semibold px-2 py-1 rounded-lg border bg-slate-950 focus:outline-none ${
                        STATUS_STYLE[lead.status]
                      }`}
                    >
                      <option value="NEW">NEW</option>
                      <option value="CONTACTED">CONTACTED</option>
                      <option value="QUALIFIED">QUALIFIED</option>
                      <option value="LOST">LOST</option>
                    </select>
                  ) : (
                    <span
                      className={`text-[11px] font-semibold px-2 py-1 rounded-lg border ${
                        STATUS_STYLE[lead.status]
                      }`}
                    >
                      {lead.status}
                    </span>
                  )}
                </td>
                {(role === 'OWNER' || role === 'ADMIN') && (
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => onDeleteLead(lead.id)}
                      className="p-1.5 rounded-lg text-slate-500 hover:text-rose-300 hover:bg-rose-500/10"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                )}
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-10 text-center text-xs text-slate-500"
                >
                  Tidak ada lead yang cocok dengan filter.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-white">
                Tambah Lead Baru
              </h3>
              <button
                onClick={() => setShowModal(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-3">
              <div>
                <label className="block text-xs text-slate-300 mb-1">
                  Nama Lengkap
                </label>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3 py-2 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-300 mb-1">
                  Email
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3 py-2 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-300 mb-1">
                  Perusahaan
                </label>
                <input
                  required
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3 py-2 text-sm text-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-slate-300 mb-1">
                    Sumber
                  </label>
                  <select
                    value={source}
                    onChange={(e) => setSource(e.target.value)}
                    className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3 py-2 text-sm text-white"
                  >
                    <option>Website Inbound</option>
                    <option>LinkedIn Ads</option>
                    <option>Referral</option>
                    <option>Webinar</option>
                    <option>Cold Email</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-slate-300 mb-1">
                    Estimasi Nilai
                  </label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={value}
                    onChange={(e) => setValue(e.target.value)}
                    className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3 py-2 text-sm text-white"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="w-full rounded-xl bg-indigo-600 hover:bg-indigo-500 py-2.5 text-sm font-semibold text-white"
              >
                Simpan Lead
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
