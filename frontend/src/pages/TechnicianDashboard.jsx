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
  const [available, setAvailable] = useState([]);
  const [selectedId, setSelectedId] = useState(null);

  const load = () =>
    Promise.all([axiosClient.get('/vehicles/my'), axiosClient.get('/vehicles/available')]).then(([my, free]) => {
      setVehicles(my.data);
      setAvailable(free.data);
    });

  // Boştaki aracı üstlen ve hemen çalışma alanında aç
  const claim = async (id) => {
    try {
      await axiosClient.put(`/vehicles/${id}/claim`);
      setSelectedId(id);
    } finally {
      load();
    }
  };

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

            {available.length > 0 && (
              <>
                <p className="pt-4 text-xs font-mono text-slate-400 uppercase tracking-widest">
                  {TEXT.available} ({available.length})
                </p>
                {available.map((v) => (
                  <div key={v.id} className="p-4 rounded-2xl border border-dashed border-slate-700 bg-[#0b101c]">
                    <div className="flex justify-between items-center gap-2">
                      <span className="font-mono font-black tracking-wider">{v.plate}</span>
                      <button onClick={() => claim(v.id)} className="px-3 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-black text-xs font-bold">
                        {TEXT.claim}
                      </button>
                    </div>
                    <p className="text-xs text-slate-400 mt-1">{v.brand} {v.model} · {v.km} KM</p>
                    {v.customerComplaint && <p className="text-xs text-slate-500 mt-1">{v.customerComplaint}</p>}
                  </div>
                ))}
              </>
            )}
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
