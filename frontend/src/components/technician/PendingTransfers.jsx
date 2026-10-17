import React, { useState, useEffect } from 'react';
import axiosClient from '../../api/axiosClient';
import { ArrowRightLeft, Check, X } from 'lucide-react';

export const PendingTransfers = ({ onActionComplete }) => {
  const [transfers, setTransfers] = useState([]);

  const fetchTransfers = async () => {
    try {
      const res = await axiosClient.get('/vehicles/transfers/pending');
      setTransfers(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchTransfers();
  }, []);

  const handleRespond = async (transferId, accept) => {
    try {
      await axiosClient.put(`/vehicles/transfer/${transferId}/respond`, { accept });
      fetchTransfers();
      if (onActionComplete) onActionComplete();
    } catch (err) {
      alert('İşlem başarısız');
    }
  };

  if (transfers.length === 0) return null;

  return (
    <div className="bg-cyan-950/40 border border-cyan-800/80 p-4 rounded-2xl mb-6">
      <div className="flex items-center gap-2 mb-3 text-cyan-300 font-bold text-xs uppercase tracking-wider">
        <ArrowRightLeft className="w-4 h-4 text-cyan-400" />
        Size Devredilmek İstenen Araçlar Var ({transfers.length})
      </div>
      <div className="space-y-2">
        {transfers.map((t) => (
          <div key={t.id} className="flex justify-between items-center bg-slate-900/80 p-3 rounded-xl border border-slate-700">
            <div className="text-xs">
              <span className="font-mono font-bold text-white px-2 py-0.5 bg-slate-800 rounded">{t.vehicle.plate}</span>
              <span className="text-slate-300 ml-2">{t.vehicle.brand} {t.vehicle.model}</span>
              <span className="text-slate-400 ml-2 text-[11px]">({t.fromTechnician.fullName} ustadan)</span>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => handleRespond(t.id, true)}
                className="flex items-center gap-1 px-3 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-semibold"
              >
                <Check className="w-3.5 h-3.5" /> Kabul Et
              </button>
              <button
                onClick={() => handleRespond(t.id, false)}
                className="flex items-center gap-1 px-3 py-1 bg-rose-700 hover:bg-rose-600 text-white rounded-lg text-xs font-semibold"
              >
                <X className="w-3.5 h-3.5" /> Reddet
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};