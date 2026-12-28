import React, { useState, useEffect } from 'react';
import { Car, LogOut, Package } from 'lucide-react';
import axiosClient from '../api/axiosClient';
import { useAuth } from '../context/AuthContext';
import { APP, TEXT } from '../config/texts';
import { money } from '../config/format';
import { StatusTimeline } from '../components/customer/StatusTimeline';
import { PartsUsedList } from '../components/customer/PartsUsedList';

const box = 'bg-slate-900 border border-slate-800 p-6 rounded-3xl';

export const CustomerDashboard = () => {
  const { user, logout } = useAuth();
  const [vehicle, setVehicle] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    axiosClient
      .get(`/vehicles/customer/${user.vehicleId}`)
      .then((res) => setVehicle(res.data))
      .catch(() => setError('Araç bilgisi alınamadı.'));
  }, [user]);

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <header className="bg-slate-900 border-b border-slate-800 px-6 py-4 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <img src="/logo.png" alt={APP.name} className="w-8 h-8 rounded-full border border-ancar-gold" />
          <span className="font-extrabold tracking-wider text-sm">{APP.customerTitle}</span>
        </div>
        <button onClick={logout} className="flex items-center gap-1.5 text-xs text-rose-400 hover:text-rose-300">
          <LogOut className="w-4 h-4" /> Çıkış
        </button>
      </header>

      <main className="max-w-4xl mx-auto p-4 sm:p-8 space-y-6">
        {error && <p className="p-3 rounded-xl bg-rose-950/60 border border-rose-800 text-rose-300 text-sm">{error}</p>}
        {!vehicle && !error && <p className="text-center text-slate-400">{APP.loading}</p>}

        {vehicle && (
          <>
            <div className={`${box} flex justify-between items-center bg-gradient-to-r from-slate-900 to-ancar-bordeauxDark/50`}>
              <div>
                <h1 className="text-xl font-bold">{vehicle.plate}</h1>
                <p className="text-xs text-slate-300 mt-1">
                  {vehicle.brand} {vehicle.model} · {vehicle.km} KM
                  {vehicle.technician && ` · ${TEXT.technician}: ${vehicle.technician.fullName}`}
                </p>
              </div>
              <Car className="w-8 h-8 text-ancar-gold" />
            </div>

            <div className={box}>
              <h2 className="text-sm font-bold text-slate-300 mb-6">Aracın Güncel Durumu</h2>
              <StatusTimeline status={vehicle.status} />
              {vehicle.status === 'ON_HOLD' && (
                <p className="mt-6 p-3 bg-amber-950/40 border border-amber-800 rounded-xl text-xs text-amber-300">
                  <b>Bekleme nedeni:</b> {vehicle.holdReason}
                </p>
              )}
            </div>

            <div className={`${box} space-y-4`}>
              <h2 className="text-sm font-bold text-slate-300 flex items-center gap-2">
                <Package className="w-4 h-4 text-ancar-gold" /> Servis Raporu
              </h2>
              <p className="text-sm text-slate-300 bg-slate-800/60 p-4 rounded-2xl">
                {vehicle.technicianNote || TEXT.customerNoteEmpty}
              </p>
              <PartsUsedList usedParts={vehicle.usedParts} />
              <div className="space-y-1 pt-3 border-t border-slate-800 text-sm">
                <p className="flex justify-between text-slate-400">
                  <span>{TEXT.labor}</span> <span className="font-mono">{money(vehicle.laborPrice)}</span>
                </p>
                <p className="flex justify-between font-bold">
                  <span>{TEXT.total}</span> <span className="font-mono text-ancar-gold">{money(vehicle.totalPrice)}</span>
                </p>
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
};
