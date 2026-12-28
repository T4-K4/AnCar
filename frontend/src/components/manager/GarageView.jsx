import React, { useState, useEffect } from 'react';
import { Search, UserCog, PackageCheck } from 'lucide-react';
import axiosClient from '../../api/axiosClient';
import { STATUS, TEXT } from '../../config/texts';
import { money, date } from '../../config/format';
import { StatusBadge } from '../shared/StatusBadge';

const FILTERS = ['ALL', 'QUEUED', 'IN_PROGRESS', 'ON_HOLD', 'READY_FOR_DELIVERY', 'DELIVERED'];

export const GarageView = () => {
  const [vehicles, setVehicles] = useState([]);
  const [technicians, setTechnicians] = useState([]);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('ALL');
  const [error, setError] = useState('');

  const load = async () => {
    const [v, s] = await Promise.all([axiosClient.get('/vehicles'), axiosClient.get('/staff')]);
    setVehicles(v.data);
    setTechnicians((s.data.data || []).filter((t) => t.isActive));
  };

  useEffect(() => {
    load().catch(() => setError('Araçlar yüklenemedi.'));
  }, []);

  // Sunucuya istek atar, hata olursa mesajı gösterir, sonra listeyi yeniler
  const run = async (request) => {
    setError('');
    try {
      await request();
      await load();
    } catch (err) {
      setError(err.response?.data?.message || 'İşlem başarısız.');
    }
  };

  const assign = (id, technicianId) => run(() => axiosClient.put(`/vehicles/${id}/assign`, { technicianId }));
  const deliver = (id) => run(() => axiosClient.put(`/vehicles/${id}/status`, { status: 'DELIVERED' }));

  const q = search.toLowerCase();
  const list = vehicles.filter(
    (v) =>
      (filter === 'ALL' || v.status === filter) &&
      `${v.plate} ${v.brand} ${v.model}`.toLowerCase().includes(q)
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 bg-[#0b101c] p-5 rounded-3xl border border-slate-800">
        <h3 className="text-xl font-black text-white">
          {TEXT.garageTitle} ({list.length})
        </h3>
        <div className="flex flex-wrap gap-2">
          {FILTERS.map((st) => (
            <button
              key={st}
              onClick={() => setFilter(st)}
              className={`px-3 py-2 rounded-xl text-xs font-mono font-bold border ${
                filter === st
                  ? 'bg-amber-500/20 text-amber-400 border-amber-500/50'
                  : 'bg-slate-900 text-slate-400 border-slate-800 hover:bg-slate-800'
              }`}
            >
              {st === 'ALL' ? 'Tümü' : STATUS[st].label}
            </button>
          ))}
        </div>
      </div>

      <div className="relative">
        <Search className="w-5 h-5 absolute left-4 top-3.5 text-slate-500" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={TEXT.searchVehicle}
          className="w-full bg-[#0b101c] border border-slate-800 rounded-2xl pl-12 pr-4 py-3 text-sm text-white outline-none focus:border-amber-400 font-mono"
        />
      </div>

      {error && <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-800 text-rose-300 text-sm">{error}</div>}

      {list.length === 0 ? (
        <div className="py-16 text-center text-slate-500 font-mono bg-[#0b101c] rounded-3xl border border-slate-800">
          {TEXT.noVehicle}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {list.map((v) => (
            <div key={v.id} className="bg-[#0b101c] border border-slate-800 rounded-3xl p-5 flex flex-col gap-4">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-xl font-black font-mono text-white tracking-wider">{v.plate}</p>
                  <p className="text-sm font-bold text-slate-300">{v.brand} {v.model}</p>
                  <p className="text-xs text-slate-500 font-mono">{v.km} KM · {date(v.createdAt)}</p>
                </div>
                <StatusBadge status={v.status} />
              </div>

              {v.customerComplaint && (
                <p className="p-3 bg-slate-900/60 rounded-2xl border border-slate-800 text-xs text-slate-300">
                  <strong className="text-amber-400 font-mono">{TEXT.complaint}: </strong>
                  {v.customerComplaint}
                </p>
              )}

              <div className="mt-auto pt-3 border-t border-slate-800 space-y-3 text-xs font-mono">
                {/* Usta ataması: teslim edilmemiş her araçta değiştirilebilir */}
                <label className="flex items-center gap-2 text-slate-400">
                  <UserCog className="w-4 h-4 text-amber-400 shrink-0" />
                  {v.status === 'DELIVERED' ? (
                    <span>{v.technician?.fullName || TEXT.unassigned}</span>
                  ) : (
                    <select
                      value={v.technicianId || ''}
                      onChange={(e) => e.target.value && assign(v.id, e.target.value)}
                      className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 text-white"
                    >
                      <option value="">{TEXT.assignPlaceholder}</option>
                      {technicians.map((t) => (
                        <option key={t.id} value={t.id}>{t.fullName}</option>
                      ))}
                    </select>
                  )}
                </label>

                <div className="flex items-center justify-between">
                  <span className="text-amber-400 font-bold">{money(v.totalPrice)}</span>
                  {v.status === 'READY_FOR_DELIVERY' && (
                    <button
                      onClick={() => deliver(v.id)}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold"
                    >
                      <PackageCheck className="w-4 h-4" /> {TEXT.deliver}
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default GarageView;
