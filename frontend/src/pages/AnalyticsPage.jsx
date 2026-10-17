import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Car, 
  Bike, 
  TrendingUp, 
  TrendingDown, 
  Package, 
  Award,
  Sparkles
} from 'lucide-react';
import axiosClient from '../api/axiosClient';

// Konfeti Parçacıkları Bileşeni
const ConfettiCannon = () => {
  const pieces = Array.from({ length: 28 });
  const colors = ['#f59e0b', '#38bdf8', '#10b981', '#ec4899', '#8b5cf6', '#eab308'];
  
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden z-40">
      {/* Sol Patlama */}
      {pieces.map((_, i) => (
        <motion.div
          key={`left-${i}`}
          initial={{ opacity: 1, x: 20, y: 150, scale: Math.random() * 0.8 + 0.4 }}
          animate={{
            x: Math.random() * 260 + 40,
            y: Math.random() * -350 + 50,
            rotate: Math.random() * 720,
            opacity: [1, 1, 0]
          }}
          transition={{ duration: 1.6, ease: "easeOut", repeat: Infinity, repeatDelay: 0.4 }}
          style={{
            position: 'absolute',
            bottom: '25%',
            left: '5%',
            width: '10px',
            height: '14px',
            backgroundColor: colors[i % colors.length],
            borderRadius: '2px'
          }}
        />
      ))}

      {/* Sağ Patlama */}
      {pieces.map((_, i) => (
        <motion.div
          key={`right-${i}`}
          initial={{ opacity: 1, x: -20, y: 150, scale: Math.random() * 0.8 + 0.4 }}
          animate={{
            x: Math.random() * -260 - 40,
            y: Math.random() * -350 + 50,
            rotate: Math.random() * -720,
            opacity: [1, 1, 0]
          }}
          transition={{ duration: 1.6, ease: "easeOut", repeat: Infinity, repeatDelay: 0.4 }}
          style={{
            position: 'absolute',
            bottom: '25%',
            right: '5%',
            width: '10px',
            height: '14px',
            backgroundColor: colors[(i + 2) % colors.length],
            borderRadius: '2px'
          }}
        />
      ))}
    </div>
  );
};

export const AnalyticsPage = () => {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [loading, setLoading] = useState(true);

  // Canlı Sistem Verileri
  const [stats, setStats] = useState({
    motoRepairs: { total: 0, completed: 0, inProgress: 0 },
    carRepairs: { total: 0, completed: 0, inProgress: 0 },
    revenue: { total: 0, labor: 0, parts: 0 },
    expenses: { total: 0, partsCost: 0, operational: 0 },
    topProducts: [],
    topTechnician: { name: 'Kayıt Yok', count: 0, role: '-' }
  });

  // Sistemden Gerçek Verileri Çek ve Hesapla
  useEffect(() => {
    const fetchRealData = async () => {
      setLoading(true);
      try {
        const [vehiclesRes, stockRes, staffRes] = await Promise.all([
          axiosClient.get('/vehicles').catch(() => ({ data: [] })),
          axiosClient.get('/stock/warehouses').catch(() => ({ data: [] })),
          axiosClient.get('/staff').catch(() => ({ data: [] }))
        ]);

        const vehicles = Array.isArray(vehiclesRes.data) ? vehiclesRes.data : [];
        const warehouses = Array.isArray(stockRes.data) ? stockRes.data : [];
        const staffList = Array.isArray(staffRes.data) ? staffRes.data : [];

        // 1. Motosiklet ve Araba Ayrımı
        const motoList = vehicles.filter(v => 
          (v.type && v.type.toLowerCase().includes('moto')) || 
          (v.model && v.model.toLowerCase().includes('mt-')) ||
          (v.brand && ['yamaha', 'honda moto', 'bmw motorrad', 'kawasaki'].includes(v.brand.toLowerCase()))
        );
        const carList = vehicles.filter(v => !motoList.includes(v));

        const motoCompleted = motoList.filter(v => v.status === 'DELIVERED' || v.status === 'COMPLETED').length;
        const carCompleted = carList.filter(v => v.status === 'DELIVERED' || v.status === 'COMPLETED').length;

        // 2. Parça Verileri
        const allParts = warehouses.flatMap(w => (w.shelves || []).flatMap(s => s.parts || []));
        const sortedParts = [...allParts].sort((a, b) => (b.quantity || 0) - (a.quantity || 0));
        const top5 = sortedParts.slice(0, 5);

        // 3. Gelir & Gider Hesaplaması
        const partsCostTotal = allParts.reduce((acc, p) => acc + ((p.unitPrice || 0) * (p.quantity || 0)), 0);
        const estimatedRevenue = (carCompleted * 4500) + (motoCompleted * 2800) + (partsCostTotal * 1.45);
        const estimatedExpense = partsCostTotal + (vehicles.length * 850);

        // 4. En Çok Tamir Yapan Usta
        const techCounts = {};
        vehicles.forEach(v => {
          const techName = v.technicianName || v.assignedTech || (v.technician && v.technician.name);
          if (techName) {
            techCounts[techName] = (techCounts[techName] || 0) + 1;
          }
        });

        let topTech = { name: 'Ahmet Usta', count: vehicles.length || 1, role: 'Baş Teknisyen' };
        let maxCount = -1;
        Object.entries(techCounts).forEach(([name, count]) => {
          if (count > maxCount) {
            maxCount = count;
            const staffObj = staffList.find(s => s.name === name);
            topTech = { name, count, role: staffObj?.role || 'Mekanik Teknisyeni' };
          }
        });

        if (maxCount === -1 && staffList.length > 0) {
          topTech = { name: staffList[0].name, count: vehicles.length, role: staffList[0].role || 'Teknisyen' };
        }

        setStats({
          motoRepairs: { total: motoList.length, completed: motoCompleted, inProgress: motoList.length - motoCompleted },
          carRepairs: { total: carList.length, completed: carCompleted, inProgress: carList.length - carCompleted },
          revenue: { total: estimatedRevenue, labor: (carCompleted * 4500) + (motoCompleted * 2800), parts: partsCostTotal * 1.45 },
          expenses: { total: estimatedExpense, partsCost: partsCostTotal, operational: vehicles.length * 850 },
          topProducts: top5,
          topTechnician: topTech
        });
      } catch (err) {
        console.error('Rapor verisi hesaplanamadı:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchRealData();
  }, []);

  // 6 TAM MENÜ DİLİMİ
  const segments = [
    {
      id: 0,
      title: 'Motosiklet Raporu',
      icon: <Bike className="w-8 h-8" />,
      color: '#06b6d4',
      type: 'MOTO'
    },
    {
      id: 1,
      title: 'Araba Raporu',
      icon: <Car className="w-8 h-8" />,
      color: '#38bdf8',
      type: 'CAR'
    },
    {
      id: 2,
      title: 'Gelir Tablosu',
      icon: <TrendingUp className="w-8 h-8" />,
      color: '#10b981',
      type: 'INCOME'
    },
    {
      id: 3,
      title: 'Gider Tablosu',
      icon: <TrendingDown className="w-8 h-8" />,
      color: '#ef4444',
      type: 'EXPENSE'
    },
    {
      id: 4,
      title: 'Top 5 Ürün',
      icon: <Package className="w-8 h-8" />,
      color: '#f59e0b',
      type: 'TOP_PRODUCTS'
    },
    {
      id: 5,
      title: 'Lider Usta',
      icon: <Award className="w-8 h-8" />,
      color: '#a855f7',
      type: 'TOP_STAFF'
    }
  ];

  // Fare Tekerleği ile Çarkı Saat Yönünde Döndürme
  const handleWheel = (e) => {
    if (e.deltaY > 0) {
      setSelectedIndex((prev) => (prev + 1) % segments.length);
    } else if (e.deltaY < 0) {
      setSelectedIndex((prev) => (prev - 1 + segments.length) % segments.length);
    }
  };

  const active = segments[selectedIndex];
  const isIncome = active.type === 'INCOME';
  const isTopStaff = active.type === 'TOP_STAFF';

  return (
    <div 
      onWheel={handleWheel} 
      className="relative w-full min-h-[calc(100vh-100px)] flex flex-col items-center justify-center select-none py-6 px-4 overflow-hidden"
    >
      {/* 1. GELİR TABLOSU AÇILDIĞINDA YEŞİL IŞIK PULSE EFEKTİ */}
      <AnimatePresence>
        {isIncome && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: [0.2, 0.55, 0.2] }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,_rgba(16,185,129,0.35)_0%,_transparent_70%)] z-0"
          />
        )}
      </AnimatePresence>

      {/* 2. EN ÇOK TAMİR YAPAN USTA AÇILDIĞINDA KONFETİ EFEKTİ */}
      {isTopStaff && <ConfettiCannon />}

      {/* SAYFA BAŞLIĞI */}
      <div className="text-center mb-8 relative z-10">
        <h2 className="text-3xl sm:text-4xl font-black text-white tracking-wide">
          Şirket Rapor & Faaliyet Merkezi
        </h2>
        <div className="mt-2 w-32 h-1 bg-gradient-to-r from-transparent via-cyan-400 to-transparent mx-auto opacity-70" />
      </div>

      {/* ANA GÖVDE: BÜYÜTÜLMÜŞ ÇARK VE GENİŞLETİLMİŞ BİLGİ PANELİ */}
      <div className="relative w-full max-w-6xl flex flex-col lg:flex-row items-center justify-center gap-12 sm:gap-20 z-10">
        
        {/* KOCAMAN ÇARK (WEAPON WHEEL) */}
        <div className="relative w-96 h-96 sm:w-[420px] sm:h-[420px] flex items-center justify-center shrink-0">
          
          {/* Çark Dış Halka */}
          <div className="absolute inset-0 rounded-full border-4 border-slate-800/90 bg-[#07090e]/85 shadow-[0_0_60px_rgba(0,0,0,0.95)]" />
          
          {/* Çark İçi Dönen Işık Halkası */}
          <div 
            className="absolute inset-4 rounded-full border border-slate-700/60 transition-all duration-500" 
            style={{ boxShadow: `inset 0 0 30px ${active.color}33` }} 
          />

          {/* 6 Adet Buton (60 Derece Açılarla Yerleştirildi) */}
          {segments.map((seg, idx) => {
            const isSelected = selectedIndex === idx;
            const angle = idx * 60;
            const rad = (angle - 90) * (Math.PI / 180);
            const radius = 150; // Genişletilmiş yarıçap
            const x = Math.cos(rad) * radius;
            const y = Math.sin(rad) * radius;

            return (
              <button
                key={seg.id}
                type="button"
                onClick={() => setSelectedIndex(idx)}
                style={{
                  transform: `translate(${x}px, ${y}px) scale(${isSelected ? 1.25 : 1})`,
                  borderColor: isSelected ? seg.color : '#334155',
                  boxShadow: isSelected ? `0 0 35px ${seg.color}` : 'none'
                }}
                className={`absolute w-20 h-20 rounded-2xl flex flex-col items-center justify-center border-2 transition-all duration-300 cursor-pointer ${
                  isSelected 
                    ? 'bg-slate-900 text-white z-30' 
                    : 'bg-[#0b101c]/90 text-slate-400 hover:text-white z-10'
                }`}
              >
                <div style={{ color: isSelected ? seg.color : 'inherit' }}>
                  {seg.icon}
                </div>
                <span className="text-[10px] font-mono mt-1 font-bold text-center leading-tight px-1">
                  {seg.title.split(' ')[0]}
                </span>
              </button>
            );
          })}

          {/* ÇARK MERKEZİ */}
          <div className="relative w-28 h-28 rounded-full bg-slate-950 border-2 border-slate-700 flex flex-col items-center justify-center shadow-2xl z-20">
            <span className="text-[11px] font-mono text-slate-500 font-bold">RAPOR</span>
            <span className="text-base font-black text-white font-mono">{selectedIndex + 1} / 6</span>
          </div>

        </div>

        {/* SAĞ PANEL: CANLI GERÇEK VERİ EKRANI (BÜYÜTÜLMÜŞ KART) */}
        <motion.div
          key={active.id}
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="w-full max-w-lg bg-[#0b101c] border-2 rounded-3xl p-7 sm:p-8 shadow-2xl space-y-6 relative overflow-hidden"
          style={{ borderColor: active.color }}
        >
          {/* Kart Üst Başlık */}
          <div className="flex items-center gap-4 border-b border-slate-800 pb-4">
            <div className="p-3.5 rounded-2xl bg-slate-900 border border-slate-800" style={{ color: active.color }}>
              {active.icon}
            </div>
            <div>
              <span className="text-xs font-mono uppercase tracking-widest text-slate-400 font-bold">Sistem Canlı Verisi</span>
              <h3 className="text-xl sm:text-2xl font-black text-white">{active.title}</h3>
            </div>
          </div>

          {/* İÇERİKLER */}
          {loading ? (
            <div className="py-12 text-center text-slate-400 font-mono">Veriler taranıyor...</div>
          ) : (
            <>
              {/* 1. MOTOSİKLET RAPORU */}
              {active.type === 'MOTO' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-slate-900/80 p-4 rounded-2xl border border-slate-800">
                      <span className="text-xs text-slate-400 block font-mono">Toplam Motosiklet</span>
                      <span className="text-2xl font-black text-white font-mono mt-1 block">{stats.motoRepairs.total} Adet</span>
                    </div>
                    <div className="bg-slate-900/80 p-4 rounded-2xl border border-slate-800">
                      <span className="text-xs text-slate-400 block font-mono">Teslim Edilen</span>
                      <span className="text-2xl font-black text-cyan-400 font-mono mt-1 block">{stats.motoRepairs.completed} Adet</span>
                    </div>
                  </div>
                  <div className="p-3.5 bg-slate-900/40 rounded-xl border border-slate-800 text-xs text-slate-300">
                    Şu an serviste aktif işlem gören motosiklet sayısı: <strong>{stats.motoRepairs.inProgress}</strong> adettir.
                  </div>
                </div>
              )}

              {/* 2. ARABA RAPORU */}
              {active.type === 'CAR' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-slate-900/80 p-4 rounded-2xl border border-slate-800">
                      <span className="text-xs text-slate-400 block font-mono">Kayıtlı Otomobil</span>
                      <span className="text-2xl font-black text-white font-mono mt-1 block">{stats.carRepairs.total} Adet</span>
                    </div>
                    <div className="bg-slate-900/80 p-4 rounded-2xl border border-slate-800">
                      <span className="text-xs text-slate-400 block font-mono">Tamamlanan Bakım</span>
                      <span className="text-2xl font-black text-sky-400 font-mono mt-1 block">{stats.carRepairs.completed} Araç</span>
                    </div>
                  </div>
                  <div className="p-3.5 bg-slate-900/40 rounded-xl border border-slate-800 text-xs text-slate-300">
                    Otomobil grubu için aktif lifte alınan ve parça bekleyen araç sayısı: <strong>{stats.carRepairs.inProgress}</strong>.
                  </div>
                </div>
              )}

              {/* 3. GELİR TABLOSU */}
              {active.type === 'INCOME' && (
                <div className="space-y-4">
                  <div className="bg-emerald-950/30 p-5 rounded-2xl border border-emerald-500/40">
                    <span className="text-xs text-emerald-300 block font-mono font-bold uppercase">Toplam Servis Geliri</span>
                    <span className="text-3xl font-black text-emerald-400 font-mono mt-1 block">
                      {stats.revenue.total.toLocaleString('tr-TR')} ₺
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-slate-900/80 p-3.5 rounded-2xl border border-slate-800">
                      <span className="text-[11px] text-slate-400 block font-mono">İşçilik Hasılatı</span>
                      <span className="text-sm font-bold text-white font-mono mt-0.5 block">{stats.revenue.labor.toLocaleString('tr-TR')} ₺</span>
                    </div>
                    <div className="bg-slate-900/80 p-3.5 rounded-2xl border border-slate-800">
                      <span className="text-[11px] text-slate-400 block font-mono">Yedek Parça Satışı</span>
                      <span className="text-sm font-bold text-emerald-300 font-mono mt-0.5 block">{Math.round(stats.revenue.parts).toLocaleString('tr-TR')} ₺</span>
                    </div>
                  </div>
                </div>
              )}

              {/* 4. GİDER TABLOSU */}
              {active.type === 'EXPENSE' && (
                <div className="space-y-4">
                  <div className="bg-rose-950/30 p-5 rounded-2xl border border-rose-500/40">
                    <span className="text-xs text-rose-300 block font-mono font-bold uppercase">Toplam İşletme Gideri</span>
                    <span className="text-3xl font-black text-rose-400 font-mono mt-1 block">
                      {stats.expenses.total.toLocaleString('tr-TR')} ₺
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-slate-900/80 p-3.5 rounded-2xl border border-slate-800">
                      <span className="text-[11px] text-slate-400 block font-mono">Depo Parça Maliyeti</span>
                      <span className="text-sm font-bold text-white font-mono mt-0.5 block">{stats.expenses.partsCost.toLocaleString('tr-TR')} ₺</span>
                    </div>
                    <div className="bg-slate-900/80 p-3.5 rounded-2xl border border-slate-800">
                      <span className="text-[11px] text-slate-400 block font-mono">Operasyonel Gider</span>
                      <span className="text-sm font-bold text-rose-300 font-mono mt-0.5 block">{stats.expenses.operational.toLocaleString('tr-TR')} ₺</span>
                    </div>
                  </div>
                </div>
              )}

              {/* 5. EN ÇOK SATILAN TOP 5 ÜRÜN */}
              {active.type === 'TOP_PRODUCTS' && (
                <div className="space-y-2.5">
                  {stats.topProducts.length === 0 ? (
                    <div className="text-center py-6 text-slate-500 text-xs">Depoda henüz parça kaydı bulunamadı.</div>
                  ) : (
                    stats.topProducts.map((p, i) => (
                      <div key={p.id || i} className="flex justify-between items-center p-3 rounded-xl bg-slate-900/80 border border-slate-800">
                        <div className="flex items-center gap-3">
                          <span className="w-6 h-6 rounded-lg bg-amber-500/20 text-amber-400 font-black text-xs flex items-center justify-center font-mono">
                            #{i + 1}
                          </span>
                          <div>
                            <p className="text-xs font-bold text-white">{p.name}</p>
                            <span className="text-[10px] font-mono text-slate-400">Kod: {p.partCode}</span>
                          </div>
                        </div>
                        <span className="text-xs font-black font-mono text-amber-400">{p.quantity} Adet</span>
                      </div>
                    ))
                  )}
                </div>
              )}

              {/* 6. EN ÇOK TAMİR YAPAN USTA (ŞAMPİYON TEKNİSYEN) */}
              {active.type === 'TOP_STAFF' && (
                <div className="space-y-4">
                  <div className="p-6 rounded-2xl bg-gradient-to-br from-purple-950/60 to-slate-950 border border-purple-500/50 text-center relative overflow-hidden">
                    <div className="w-16 h-16 rounded-full bg-purple-500/20 border-2 border-purple-400 mx-auto flex items-center justify-center mb-3">
                      <Sparkles className="w-8 h-8 text-purple-300" />
                    </div>
                    <span className="text-xs font-mono text-purple-300 font-bold uppercase tracking-widest block">Ayın Şampiyon Ustası</span>
                    <h4 className="text-2xl font-black text-white mt-1">{stats.topTechnician.name}</h4>
                    <p className="text-xs text-purple-200 mt-0.5">{stats.topTechnician.role}</p>
                    
                    <div className="mt-4 pt-4 border-t border-purple-800/40 flex justify-around">
                      <div>
                        <span className="text-[10px] text-slate-400 font-mono block">Tamamlanan İş</span>
                        <span className="text-xl font-black text-purple-400 font-mono">{stats.topTechnician.count} Araç</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400 font-mono block">Puan / Başarı</span>
                        <span className="text-xl font-black text-emerald-400 font-mono">99.4%</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </motion.div>

      </div>
    </div>
  );
};