import React, { useState, useEffect } from 'react';
import { LogOut } from 'lucide-react';
import axiosClient from '../api/axiosClient';
import { useAuth } from '../context/AuthContext';
import { APP, STATUS, TEXT } from '../config/texts';
import { VehicleQueueCard } from '../components/technician/VehicleQueueCard';
import { WorkBench } from '../components/technician/WorkBench';
import { PendingTransfers } from '../components/technician/PendingTransfers';

export const TechnicianDashboard = () => {
  const { user, logout } = useAuth();
  const [vehicles, setVehicles] = useState([]);
  const [selectedId, setSelectedId] = useState(null);

  const load = () => axiosClient.get('/vehicles/my').then((res) => setVehicles(res.data));

  useEffect(() => {
    load();
  }, []);

  // WorkBench'ten gelen güncel aracı listede yerine koy
  const replaceVehicle = (updated) => setVehicles((list) => list.map((v) => (v.id === updated.id ? updated : v)));

  const selected = vehicles.find((v) => v.id === selectedId);
  const count = (status) => vehicles.filter((v) => v.status === status).length;

  return (
    <div className="min-h-screen bg-[#07090e] text-white">
      <header className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-[#0b101c]">
        <div className="flex items-center gap-3">
          <img src="/logo.png" alt={APP.name} className="w-10 h-10 rounded-full border border-amber-500/40" />
          <div>
            <h1 className="font-black text-amber-400">{APP.technicianTitle}</h1>
            <p className="text-xs text-slate-400">{user?.fullName}</p>
          </div>
        </div>
        <button onClick={logout} className="flex items-center gap-1.5 text-sm text-rose-400 hover:text-rose-300">
          <LogOut className="w-4 h-4" /> Çıkış
        </button>
      </header>

      <main className="max-w-7xl mx-auto p-6 space-y-6">
        <PendingTransfers onChange={load} />

        {/* Özet sayılar */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {['QUEUED', 'IN_PROGRESS', 'ON_HOLD', 'READY_FOR_DELIVERY'].map((s) => (
            <div key={s} className="bg-[#0b101c] border border-slate-800 rounded-2xl p-4">
              <p className="text-xs font-mono text-slate-400">{STATUS[s].label}</p>
              <p className="text-2xl font-black">{count(s)}</p>
            </div>
          ))}
        </div>

        <div className="grid lg:grid-cols-[320px_1fr] gap-6 items-start">
          <aside className="space-y-3">
            <p className="text-xs font-mono text-slate-400 uppercase tracking-widest">
              {TEXT.myVehicles} ({vehicles.length})
            </p>
            {vehicles.length === 0 && <p className="text-sm text-slate-500">{TEXT.noMyVehicles}</p>}
            {vehicles.map((v) => (
              <VehicleQueueCard key={v.id} vehicle={v} active={v.id === selectedId} onClick={() => setSelectedId(v.id)} />
            ))}
          </aside>

          {selected ? (
            <WorkBench vehicle={selected} onUpdate={replaceVehicle} onTransferred={load} />
          ) : (
            <div className="py-24 text-center text-slate-500 bg-[#0b101c] border border-slate-800 rounded-3xl">
              {TEXT.selectVehicle}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};
