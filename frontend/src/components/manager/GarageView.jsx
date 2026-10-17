import React, { useState, useEffect } from 'react';
import axiosClient from '../../api/axiosClient';
import { 
  Car, 
  Search, 
  Clock, 
  Wrench, 
  CheckCircle, 
  AlertCircle 
} from 'lucide-react';

export const GarageView = () => {
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('ALL');

  const fetchVehicles = async () => {
    setLoading(true);
    try {
      const res = await axiosClient.get('/vehicles');
      setVehicles(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error('Araçlar yüklenemedi:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVehicles();
  }, []);

  const filteredVehicles = vehicles.filter(v => {
    const matchSearch = 
      (v.plate || '').toLowerCase().includes(search.toLowerCase()) ||
      (v.brand || '').toLowerCase().includes(search.toLowerCase()) ||
      (v.model || '').toLowerCase().includes(search.toLowerCase());

    const matchFilter = filter === 'ALL' ? true : v.status === filter;
    return matchSearch && matchFilter;
  });

  return (
    <div className="space-y-6">
      {/* Üst Filtre & Arama */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-[#0b101c] p-5 rounded-3xl border border-slate-800 shadow-xl">
        <div>
          <span className="text-xs font-mono text-amber-400 uppercase tracking-widest font-black block mb-1">
            GARAJ & ATÖLYE
          </span>
          <h3 className="text-xl font-black text-white">
            Servisteki Araçlar ({filteredVehicles.length})
          </h3>
        </div>

        <div className="flex gap-2">
          {['ALL', 'QUEUED', 'IN_PROGRESS', 'READY_FOR_DELIVERY'].map((st) => (
            <button
              key={st}
              onClick={() => setFilter(st)}
              className={`px-3 py-2 rounded-xl text-xs font-mono font-bold transition-all border cursor-pointer ${
                filter === st
                  ? 'bg-amber-500/20 text-amber-400 border-amber-500/50'
                  : 'bg-slate-900 text-slate-400 border-slate-800 hover:bg-slate-800'
              }`}
            >
              {st === 'ALL' ? 'Tümü' :
               st === 'QUEUED' ? 'Sırada' :
               st === 'IN_PROGRESS' ? 'İşlemde' : 'Hazır'}
            </button>
          ))}
        </div>
      </div>

      {/* Arama Barı */}
      <div className="relative">
        <Search className="w-5 h-5 absolute left-4 top-3.5 text-slate-500" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Plaka, marka veya model ara..."
          className="w-full bg-[#0b101c] border border-slate-800 rounded-2xl pl-12 pr-4 py-3 text-sm text-white placeholder:text-slate-500 outline-none focus:border-amber-400 font-mono"
        />
      </div>

      {/* Araç Kartları Listesi */}
      {loading ? (
        <div className="py-16 text-center text-slate-400 font-mono">Araçlar yükleniyor...</div>
      ) : filteredVehicles.length === 0 ? (
        <div className="py-16 text-center text-slate-500 font-mono bg-[#0b101c] rounded-3xl border border-slate-800">
          Kayıtlı veya filtreye uyan araç bulunamadı.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredVehicles.map((v) => (
            <div 
              key={v.id}
              className="bg-[#0b101c] border border-slate-800 rounded-3xl p-5 flex flex-col justify-between shadow-xl space-y-4"
            >
              <div>
                <div className="flex justify-between items-start mb-2">
                  <span className="text-xl font-black font-mono text-white tracking-wider">{v.plate}</span>
                  <span className={`px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold uppercase border ${
                    v.status === 'READY_FOR_DELIVERY' ? 'bg-emerald-950/60 text-emerald-300 border-emerald-700' :
                    v.status === 'IN_PROGRESS' ? 'bg-amber-950/60 text-amber-300 border-amber-700' :
                    'bg-slate-900 text-slate-400 border-slate-800'
                  }`}>
                    {v.status === 'READY_FOR_DELIVERY' ? 'Hazır' :
                     v.status === 'IN_PROGRESS' ? 'Tamirde' : 'Sırada'}
                  </span>
                </div>

                <h4 className="text-sm font-bold text-slate-300">{v.brand} {v.model}</h4>
                <p className="text-xs text-slate-500 font-mono mt-1">{v.km} KM</p>

                {v.customerComplaint && (
                  <div className="mt-3 p-3 bg-slate-900/60 rounded-2xl border border-slate-800 text-xs text-slate-300">
                    <strong className="text-amber-400 font-mono block mb-1 text-[11px]">Şikayet / Not:</strong>
                    {v.customerComplaint}
                  </div>
                )}
              </div>

              <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400 font-mono">
                <span>Giriş: {new Date(v.createdAt).toLocaleDateString('tr-TR')}</span>
                <span className="text-amber-400 font-bold">{v.customerPhone}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default GarageView;
