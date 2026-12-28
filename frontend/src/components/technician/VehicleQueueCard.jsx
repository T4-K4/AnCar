import React from 'react';
import { StatusBadge } from '../shared/StatusBadge';

// Usta panelinin solundaki araç listesi kartı
export const VehicleQueueCard = ({ vehicle, active, onClick }) => (
  <button
    onClick={onClick}
    className={`w-full text-left p-4 rounded-2xl border transition ${
      active ? 'bg-amber-500/10 border-amber-500/60' : 'bg-[#0b101c] border-slate-800 hover:border-slate-600'
    }`}
  >
    <div className="flex justify-between items-start gap-2">
      <span className="font-mono font-black text-white tracking-wider">{vehicle.plate}</span>
      <StatusBadge status={vehicle.status} />
    </div>
    <p className="text-xs text-slate-400 mt-1">{vehicle.brand} {vehicle.model} · {vehicle.km} KM</p>
  </button>
);
