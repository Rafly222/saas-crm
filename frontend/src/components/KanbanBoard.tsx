import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { Deal, PipelineStage, Role } from '../types/crm';
import { formatIDR } from '../lib/demoData';

interface KanbanBoardProps {
  stages: PipelineStage[];
  role: Role;
  onMoveDeal: (dealId: string, fromStageId: string, toStageId: string) => void;
  onAddDeal: (deal: Omit<Deal, 'id'>) => void;
  onDeleteDeal: (dealId: string, stageId: string) => void;
}

const PRIORITY_BADGE: Record<Deal['priority'], string> = {
  HIGH: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
  MEDIUM: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  LOW: 'bg-slate-500/15 text-slate-300 border-slate-500/30',
};

export const KanbanBoard: React.FC<KanbanBoardProps> = ({
  stages,
  role,
  onMoveDeal,
  onAddDeal,
  onDeleteDeal,
}) => {
  const canEdit = role === 'OWNER' || role === 'ADMIN' || role === 'SALES_REP';
  const [dragged, setDragged] = useState<{ dealId: string; stageId: string } | null>(
    null
  );
  const [showModal, setShowModal] = useState(false);
  const [title, setTitle] = useState('');
  const [company, setCompany] = useState('');
  const [value, setValue] = useState('50000000');
  const [stageId, setStageId] = useState(stages[0]?.id || '');
  const [priority, setPriority] = useState<Deal['priority']>('MEDIUM');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !company.trim()) return;
    onAddDeal({
      title: title.trim(),
      company: company.trim(),
      value: Number(value) || 0,
      stageId: stageId || stages[0]?.id || '',
      ownerName: 'Rafly',
      priority,
      expectedCloseDate: new Date().toISOString().slice(0, 10),
    });
    setTitle('');
    setCompany('');
    setValue('50000000');
    setShowModal(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-white">
            Sales Pipeline Kanban
          </h2>
          <p className="text-xs text-slate-400">
            Seret kartu antar kolom atau gunakan tombol panah untuk memindahkan deal.
          </p>
        </div>
        {canEdit && (
          <button
            onClick={() => setShowModal(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 px-4 py-2 text-xs font-semibold text-white transition"
          >
            <Plus className="w-4 h-4" />
            Tambah Deal
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {stages.map((stage, stageIdx) => {
          const totalValue = stage.deals.reduce((sum, d) => sum + d.value, 0);
          return (
            <div
              key={stage.id}
              onDragOver={(e) => {
                if (canEdit) e.preventDefault();
              }}
              onDrop={() => {
                if (canEdit && dragged && dragged.stageId !== stage.id) {
                  onMoveDeal(dragged.dealId, dragged.stageId, stage.id);
                }
                setDragged(null);
              }}
              className="rounded-2xl border border-slate-800 bg-slate-900/60 p-3.5 flex flex-col min-h-[380px]"
            >
              <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-800">
                <div className="flex items-center gap-2">
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: stage.color }}
                  />
                  <span className="text-sm font-semibold text-white">
                    {stage.name}
                  </span>
                  <span className="text-[11px] px-1.5 py-0.5 rounded-md bg-slate-800 text-slate-300">
                    {stage.deals.length}
                  </span>
                </div>
                <span className="text-[11px] font-medium text-emerald-300">
                  {formatIDR(totalValue)}
                </span>
              </div>

              <div className="space-y-3 flex-1">
                {stage.deals.map((deal) => (
                  <div
                    key={deal.id}
                    draggable={canEdit}
                    onDragStart={() =>
                      setDragged({ dealId: deal.id, stageId: stage.id })
                    }
                    className={`rounded-xl border border-slate-800 bg-slate-950 p-3.5 space-y-2.5 transition ${
                      canEdit
                        ? 'cursor-grab active:cursor-grabbing hover:border-indigo-500/50'
                        : ''
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-sm font-semibold text-white leading-snug">
                          {deal.title}
                        </div>
                        <div className="text-xs text-slate-400 mt-0.5">
                          {deal.company}
                        </div>
                      </div>
                      <span
                        className={`text-[10px] font-semibold px-1.5 py-0.5 rounded border ${
                          PRIORITY_BADGE[deal.priority]
                        }`}
                      >
                        {deal.priority}
                      </span>
                    </div>

                    <div className="text-sm font-bold text-indigo-300">
                      {formatIDR(deal.value)}
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-slate-400">
                      <span>Owner: {deal.ownerName}</span>
                      {deal.expectedCloseDate && (
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {deal.expectedCloseDate}
                        </span>
                      )}
                    </div>

                    {canEdit && (
                      <div className="flex items-center justify-between pt-2 border-t border-slate-800/80">
                        <div className="flex items-center gap-1">
                          <button
                            disabled={stageIdx === 0}
                            onClick={() =>
                              onMoveDeal(
                                deal.id,
                                stage.id,
                                stages[stageIdx - 1].id
                              )
                            }
                            title="Geser ke tahap sebelumnya"
                            className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:border-indigo-500 disabled:opacity-30"
                          >
                            <ArrowLeft className="w-3.5 h-3.5" />
                          </button>
                          <button
                            disabled={stageIdx === stages.length - 1}
                            onClick={() =>
                              onMoveDeal(
                                deal.id,
                                stage.id,
                                stages[stageIdx + 1].id
                              )
                            }
                            title="Geser ke tahap berikutnya"
                            className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:border-indigo-500 disabled:opacity-30"
                          >
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        {(role === 'OWNER' || role === 'ADMIN') && (
                          <button
                            onClick={() => onDeleteDeal(deal.id, stage.id)}
                            title="Hapus deal"
                            className="p-1.5 rounded-lg text-slate-500 hover:text-rose-300 hover:bg-rose-500/10"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                ))}

                {stage.deals.length === 0 && (
                  <div className="h-24 rounded-xl border border-dashed border-slate-800 flex items-center justify-center text-xs text-slate-500">
                    Drop deal di sini
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-white">
                Tambah Deal Baru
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
                  Judul Deal
                </label>
                <input
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Enterprise CRM License"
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
                  placeholder="PT Maju Jaya"
                  className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3 py-2 text-sm text-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-slate-300 mb-1">
                    Nilai (IDR)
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
                <div>
                  <label className="block text-xs text-slate-300 mb-1">
                    Prioritas
                  </label>
                  <select
                    value={priority}
                    onChange={(e) =>
                      setPriority(e.target.value as Deal['priority'])
                    }
                    className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3 py-2 text-sm text-white"
                  >
                    <option value="LOW">LOW</option>
                    <option value="MEDIUM">MEDIUM</option>
                    <option value="HIGH">HIGH</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs text-slate-300 mb-1">
                  Tahap Awal
                </label>
                <select
                  value={stageId}
                  onChange={(e) => setStageId(e.target.value)}
                  className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3 py-2 text-sm text-white"
                >
                  {stages.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="submit"
                className="w-full rounded-xl bg-indigo-600 hover:bg-indigo-500 py-2.5 text-sm font-semibold text-white"
              >
                Simpan Deal
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
