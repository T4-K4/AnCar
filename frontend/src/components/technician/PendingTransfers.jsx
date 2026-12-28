import React, { useState, useEffect } from 'react';
import { ArrowRightLeft, Check, X } from 'lucide-react';
import axiosClient from '../../api/axiosClient';

// Ustaya gelen devir talepleri. Talep yoksa hiçbir şey göstermez.
export const PendingTransfers = ({ onChange }) => {
  const [transfers, setTransfers] = useState([]);

  const load = () => axiosClient.get('/vehicles/transfers/pending').then((res) => setTransfers(res.data));

  useEffect(() => {
    load();
  }, []);

  const respond = async (id, accept) => {
    await axiosClient.put(`/vehicles/transfer/${id}/respond`, { accept });
    await load();
    onChange?.();
  };

  if (transfers.length === 0) return null;

  return (
    <div className="bg-cyan-950/40 border border-cyan-800/80 p-4 rounded-2xl space-y-2">
      <p className="flex items-center gap-2 text-cyan-300 font-bold text-xs uppercase tracking-wider">
        <ArrowRightLeft className="w-4 h-4" /> Size devredilmek istenen araçlar ({transfers.length})
      </p>
      {transfers.map((t) => (
        <div key={t.id} className="flex flex-wrap justify-between items-center gap-2 bg-slate-900/80 p-3 rounded-xl border border-slate-700 text-xs">
          <span>
            <b className="font-mono text-white">{t.vehicle.plate}</b>
            <span className="text-slate-300 ml-2">{t.vehicle.brand} {t.vehicle.model}</span>
            <span className="text-slate-500 ml-2">({t.fromTechnician.fullName})</span>
          </span>
          <span className="flex gap-2">
            <button onClick={() => respond(t.id, true)} className="flex items-center gap-1 px-3 py-1 bg-emerald-600 hover:bg-emerald-500 rounded-lg font-semibold">
              <Check className="w-3.5 h-3.5" /> Kabul Et
            </button>
            <button onClick={() => respond(t.id, false)} className="flex items-center gap-1 px-3 py-1 bg-rose-700 hover:bg-rose-600 rounded-lg font-semibold">
              <X className="w-3.5 h-3.5" /> Reddet
            </button>
          </span>
        </div>
      ))}
    </div>
  );
};
