import React from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { Activity, Car, Wrench, ShieldCheck, Database, Layers, ArrowDown, Clock } from 'lucide-react';

export const ExplodedCarScene = ({ stats = { inService: 6, waiting: 3, stockValue: '142.500 ₺', mechanics: 4 } }) => {
  const { scrollYProgress } = useScroll();

  // Scroll miktarına göre parçaların ayrışma mesafeleri
  const roofY = useTransform(scrollYProgress, [0, 0.35], [0, -120]);
  const hoodY = useTransform(scrollYProgress, [0, 0.35], [0, -70]);
  const hoodZ = useTransform(scrollYProgress, [0, 0.35], [0, 80]);
  const engineY = useTransform(scrollYProgress, [0.05, 0.4], [0, -35]);
  const wheelLeftX = useTransform(scrollYProgress, [0, 0.35], [0, -100]);
  const wheelRightX = useTransform(scrollYProgress, [0, 0.35], [0, 100]);
  const chassisScale = useTransform(scrollYProgress, [0, 0.35], [1, 0.95]);

  // Yan HUD panellerinin açılma animasyonu
  const statsOpacity = useTransform(scrollYProgress, [0.1, 0.35], [0, 1]);
  const statsLeftX = useTransform(scrollYProgress, [0.1, 0.35], [-50, 0]);
  const statsRightX = useTransform(scrollYProgress, [0.1, 0.35], [50, 0]);

  return (
    <div className="relative w-full min-h-[85vh] flex flex-col items-center justify-center overflow-hidden py-10">
      
      {/* Arka Plan Izgarası ve Işıklandırma */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-slate-900/60 via-[#07090e] to-[#07090e] pointer-events-none" />
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b15_1px,transparent_1px),linear-gradient(to_bottom,#1e293b15_1px,transparent_1px)] bg-[size:32px_32px] pointer-events-none" />
      
      {/* Üst Başlık */}
      <div className="relative z-10 text-center mb-6">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-900 border border-slate-800 text-[11px] font-bold text-amber-400 uppercase tracking-widest">
          <Layers className="w-3.5 h-3.5" />
          AnCar Telemetri & Canlı Araç Mimarisi
        </span>
        <h2 className="text-2xl sm:text-4xl font-black text-white mt-2 tracking-tight">
          Canlı Servis Hattı & Parça Ayrışım Görünümü
        </h2>
        <p className="text-xs text-slate-400 mt-1 max-w-lg mx-auto flex items-center justify-center gap-1.5">
          <span>Aşağı kaydırdıkça sistem donanımı ve araç katmanları açılır</span>
          <ArrowDown className="w-3.5 h-3.5 text-amber-400 animate-bounce" />
        </p>
      </div>

      {/* 3D PATLATILMIŞ ARAÇ SAHNESİ VE HUD BİLGİ KARTLARI */}
      <div className="relative w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-center px-4 z-10">
        
        {/* SOL HUD: İŞLEMDEKİLER & KUYRUK */}
        <motion.div 
          style={{ opacity: statsOpacity, x: statsLeftX }}
          className="lg:col-span-3 space-y-4"
        >
          <div className="bg-slate-900/90 border border-cyan-500/30 p-4 rounded-2xl backdrop-blur-md shadow-2xl">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] uppercase font-bold text-cyan-400 tracking-wider">İşlemdeki Araçlar</span>
              <Activity className="w-4 h-4 text-cyan-400 animate-pulse" />
            </div>
            <p className="text-3xl font-black text-white">{stats.inService} Lift Dolu</p>
            <p className="text-[11px] text-slate-400 mt-1">Ustalar aktif olarak arıza ve periyodik bakım üzerinde.</p>
            <div className="mt-3 h-1 w-full bg-slate-800 rounded-full overflow-hidden">
              <div className="h-full bg-cyan-400 w-3/4 rounded-full" />
            </div>
          </div>

          <div className="bg-slate-900/90 border border-amber-500/30 p-4 rounded-2xl backdrop-blur-md shadow-2xl">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] uppercase font-bold text-amber-400 tracking-wider">Sıra Bekleyenler</span>
              <Clock className="w-4 h-4 text-amber-400" />
            </div>
            <p className="text-3xl font-black text-white">{stats.waiting} Araç Kuyrukta</p>
            <p className="text-[11px] text-slate-400 mt-1">Sırası gelen araç için usta çağrısı hazır bekliyor.</p>
          </div>
        </motion.div>

        {/* ORTA: PARÇALARA AYRILAN 3D GÖRÜNÜM */}
        <div className="lg:col-span-6 relative h-[380px] flex items-center justify-center [perspective:1000px]">
          
          <div className="relative w-full max-w-[360px] h-[320px] flex items-center justify-center [transform-style:preserve-3d]">
            
            {/* 1. KABİN & TAVAN MODÜLÜ (Yukarı açılır) */}
            <motion.div 
              style={{ y: roofY }}
              className="absolute top-2 w-52 h-24 rounded-2xl bg-gradient-to-br from-cyan-500/20 to-slate-800/40 border border-cyan-400/50 backdrop-blur-md shadow-[0_0_25px_rgba(6,182,212,0.2)] flex items-center justify-center text-xs font-bold text-cyan-300"
            >
              <div className="flex flex-col items-center">
                <span className="text-[10px] text-cyan-400 font-mono tracking-wider">KABİN & TAVAN</span>
                <span className="text-[9px] text-slate-400">Sensör & Donanım Katmanı</span>
              </div>
            </motion.div>

            {/* 2. GÖVDE & KAPUT (Yukarı ve İleri fırlar) */}
            <motion.div 
              style={{ y: hoodY, z: hoodZ }}
              className="absolute top-20 w-64 h-24 rounded-2xl bg-gradient-to-r from-rose-950/80 to-slate-900 border-2 border-rose-700/60 shadow-xl flex items-center justify-center text-xs font-black text-rose-300"
            >
              <div className="flex flex-col items-center">
                <span className="text-xs font-mono tracking-wider">GÖVDE & KAPUT</span>
                <span className="text-[9px] text-rose-400/80">OCR Plaka & 4 Açı Denetimi</span>
              </div>
            </motion.div>

            {/* 3. MOTOR BLOĞU (Araya çıkar) */}
            <motion.div 
              style={{ y: engineY }}
              className="absolute top-32 w-40 h-20 rounded-xl bg-slate-950/90 border border-amber-400/80 shadow-[0_0_20px_rgba(251,191,36,0.2)] flex items-center justify-center"
            >
              <div className="flex flex-col items-center text-center">
                <Wrench className="w-4 h-4 text-amber-400 mb-0.5 animate-spin" style={{ animationDuration: '6s' }} />
                <span className="text-[10px] font-black text-amber-300 font-mono">GÜÇ & MOTOR BLOĞU</span>
                <span className="text-[8px] text-slate-400">Yağ, Filtre & Mekanik Hat</span>
              </div>
            </motion.div>

            {/* 4. SOL TEKERLEK (Sola fırlar) */}
            <motion.div 
              style={{ x: wheelLeftX }}
              className="absolute bottom-8 -left-6 w-16 h-24 rounded-2xl bg-slate-950 border-2 border-slate-700 shadow-2xl flex flex-col items-center justify-center text-[9px] text-slate-400 font-mono"
            >
              <div className="w-7 h-7 rounded-full border border-dashed border-slate-500 mb-1" />
              <span>ÖN-SOL</span>
              <span className="text-[8px] text-amber-400 font-bold">Disk/Balata</span>
            </motion.div>

            {/* 5. SAĞ TEKERLEK (Sağa fırlar) */}
            <motion.div 
              style={{ x: wheelRightX }}
              className="absolute bottom-8 -right-6 w-16 h-24 rounded-2xl bg-slate-950 border-2 border-slate-700 shadow-2xl flex flex-col items-center justify-center text-[9px] text-slate-400 font-mono"
            >
              <div className="w-7 h-7 rounded-full border border-dashed border-slate-500 mb-1" />
              <span>ÖN-SAĞ</span>
              <span className="text-[8px] text-amber-400 font-bold">Disk/Balata</span>
            </motion.div>

            {/* 6. TAŞIYICI ŞASİ (Sabit) */}
            <motion.div 
              style={{ scale: chassisScale }}
              className="absolute bottom-2 w-72 h-14 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-inner flex items-center justify-center text-[10px] font-mono text-slate-500"
            >
              LİFT PLATFORMU • ALT TAŞIYICI ŞASİ
            </motion.div>

          </div>
        </div>

        {/* SAĞ HUD: STOK HACMİ & PERSONEL KADROSU */}
        <motion.div 
          style={{ opacity: statsOpacity, x: statsRightX }}
          className="lg:col-span-3 space-y-4"
        >
          <div className="bg-slate-900/90 border border-emerald-500/30 p-4 rounded-2xl backdrop-blur-md shadow-2xl">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] uppercase font-bold text-emerald-400 tracking-wider">Depo Stok Hacmi</span>
              <Database className="w-4 h-4 text-emerald-400" />
            </div>
            <p className="text-3xl font-black text-white">{stats.stockValue}</p>
            <p className="text-[11px] text-slate-400 mt-1">Oto & Motor reyonlarında anlık parça mevcudu.</p>
          </div>

          <div className="bg-slate-900/90 border border-rose-500/30 p-4 rounded-2xl backdrop-blur-md shadow-2xl">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] uppercase font-bold text-rose-400 tracking-wider">Teknik Kadro</span>
              <ShieldCheck className="w-4 h-4 text-rose-400" />
            </div>
            <p className="text-3xl font-black text-white">{stats.mechanics} Yetkili Usta</p>
            <p className="text-[11px] text-slate-400 mt-1">2FA SMS onaylı usta ve devir ağı devrede.</p>
          </div>
        </motion.div>

      </div>

    </div>
  );
};