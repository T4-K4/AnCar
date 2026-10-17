import React, { useState, useEffect } from 'react';
import axiosClient from '../api/axiosClient';
import { useAuth } from '../context/AuthContext';
import { Car, Clock, Wrench, CheckCircle2, ShieldCheck, LogOut, Package } from 'lucide-react';

export const CustomerDashboard = () => {
  const { user, logout } = useAuth();
  const [vehicle, setVehicle] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCustomerVehicle = async () => {
      try {
        const res = await axiosClient.get(`/vehicles/customer/${user.vehicleId}`);
        setVehicle(res.data);
      } catch (err) {
        console.error('Müşteri aracı yüklenemedi:', err);
      } finally {
        setLoading(false);
      }
    };
    if (user?.vehicleId) fetchCustomerVehicle();
  }, [user]);

  if (loading) {
    return <div className="min-h-screen bg-slate-950 flex items-center justify-center text-white">Yükleniyor...</div>;
  }

  const steps = [
    { key: 'QUEUED', label: 'Servis Sırasında', icon: Clock },
    { key: 'IN_PROGRESS', label: 'Usta Bakımında', icon: Wrench },
    { key: 'READY_FOR_DELIVERY', label: 'Teslime Hazır', icon: CheckCircle2 },
  ];

  const getStepIndex = (st) => {
    if (st === 'QUEUED') return 0;
    if (st === 'IN_PROGRESS' || st === 'ON_HOLD') return 1;
    if (st === 'READY_FOR_DELIVERY' || st === 'DELIVERED') return 2;
    return 0;
  };

  const currentIndex = getStepIndex(vehicle?.status);

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      {/* Üst Bar */}
      <header className="bg-slate-900 border-b border-slate-800 px-6 py-4 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-ancar-bordeaux flex items-center justify-center border border-ancar-gold font-bold text-xs text-ancar-gold">
            An
          </div>
          <span className="font-extrabold tracking-wider text-sm">AnCar Müşteri Takip Portalı</span>
        </div>
        <button
          onClick={logout}
          className="flex items-center gap-1.5 text-xs text-rose-400 hover:text-rose-300"
        >
          <LogOut className="w-4 h-4" />
          Çıkış
        </button>
      </header>

      <main className="max-w-4xl mx-auto p-4 sm:p-8 space-y-6">
        {/* Karşılama Kartı */}
        <div className="bg-gradient-to-r from-slate-900 to-ancar-bordeauxDark/50 border border-slate-800 p-6 rounded-3xl flex justify-between items-center shadow-xl">
          <div>
            <span className="text-xs text-ancar-gold font-semibold uppercase">Hoş Geldiniz</span>
            <h1 className="text-xl font-bold mt-0.5">{vehicle?.plate} Plakalı Aracınız</h1>
            <p className="text-xs text-slate-300 mt-1">{vehicle?.brand} {vehicle?.model} • {vehicle?.km} KM</p>
          </div>
          <div className="p-3 bg-slate-800/80 rounded-2xl border border-slate-700">
            <Car className="w-8 h-8 text-ancar-gold" />
          </div>
        </div>

        {/* Canlı Bakım İlerleme Çubuğu */}
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-3xl shadow-xl">
          <h2 className="text-sm font-bold text-slate-300 mb-6">Aracın Güncel Durumu</h2>
          
          <div className="grid grid-cols-3 gap-2 relative">
            {steps.map((s, idx) => {
              const Icon = s.icon;
              const isPassed = idx <= currentIndex;
              return (
                <div key={s.key} className="flex flex-col items-center text-center">
                  <div className={`w-10 h-10 rounded-2xl flex items-center justify-center mb-2 transition shadow-md ${
                    isPassed ? 'bg-ancar-bordeaux border-2 border-ancar-gold text-white' : 'bg-slate-800 text-slate-500'
                  }`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className={`text-xs font-bold ${isPassed ? 'text-white' : 'text-slate-500'}`}>
                    {s.label}
                  </span>
                </div>
              );
            })}
          </div>

          {vehicle?.status === 'ON_HOLD' && (
            <div className="mt-6 p-3 bg-amber-950/40 border border-amber-800 rounded-xl text-xs text-amber-300">
              <strong>Bekleme Nedeni:</strong> {vehicle.holdReason || 'Parça temini bekleniyor.'}
            </div>
          )}
        </div>

        {/* Yapılan İşlemler ve Değişen Parçalar */}
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-3xl shadow-xl space-y-4">
          <h2 className="text-sm font-bold text-slate-300 flex items-center gap-2">
            <Package className="w-4 h-4 text-ancar-gold" />
            Servis Raporu ve Parça Değişimleri
          </h2>

          <div className="text-xs text-slate-300 bg-slate-800/60 p-4 rounded-2xl border border-slate-700/60">
            <p className="font-semibold text-slate-400 mb-1">Usta Görüşü & Notu:</p>
            <p>{vehicle?.technicianNote || 'Aracınız şu an incelenmektedir.'}</p>
          </div>

          <div>
            <span className="text-xs font-semibold text-slate-400 mb-2 block">Kullanılan Yedek Parçalar & Sıvılar:</span>
            {vehicle?.usedParts?.length === 0 ? (
              <p className="text-xs text-slate-500 italic">Henüz parça kaydı girilmemiş.</p>
            ) : (
              <div className="space-y-2">
                {vehicle?.usedParts?.map((up) => (
                  <div key={up.id} className="flex justify-between items-center p-3 bg-slate-800/40 rounded-xl border border-slate-800 text-xs">
                    <span className="font-medium text-white">{up.part?.name}</span>
                    <span className="text-slate-400 font-mono">{up.quantity} Adet</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};