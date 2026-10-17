import React from 'react';
import { motion } from 'framer-motion';
import { Wrench, Car, Bike, Sparkles, CheckCircle2 } from 'lucide-react';

export const WelcomeBanner = ({ userName, roleText }) => {
  return (
    <div className="relative overflow-hidden bg-gradient-to-r from-slate-900 via-ancar-bordeauxDark to-slate-900 rounded-3xl p-6 md:p-8 text-white shadow-xl border border-ancar-gold/30 mb-8">
      {/* Arka Plan Işık Efekti */}
      <div className="absolute -right-10 -bottom-10 w-60 h-60 bg-ancar-gold/10 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
        {/* Sol Karşılama Metni */}
        <div className="text-center md:text-left space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-ancar-gold/20 border border-ancar-gold/40 text-ancar-gold text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>AnCar Garaj Kontrol Merkezi</span>
          </div>
          <h1 className="text-2xl md:text-4xl font-extrabold tracking-tight">
            Hoş Geldiniz, <span className="text-ancar-gold">{userName || 'Kullanıcı'}</span> 👋
          </h1>
          <p className="text-slate-300 text-sm md:text-base max-w-xl">
            {roleText || 'Teknik servis operasyonları, aktif bakım süreçleri ve filo durumunu buradan yönetebilirsiniz.'}
          </p>
        </div>

        {/* Sağ: Sempatik Animasyonlu Garaj & Usta İllüstrasyonu */}
        <div className="flex items-center gap-3 bg-slate-800/80 border border-slate-700/80 p-4 rounded-2xl shadow-inner backdrop-blur-sm">
          {/* Motosiklet */}
          <motion.div
            animate={{ y: [0, -4, 0] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
            className="flex flex-col items-center"
          >
            <div className="w-12 h-12 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center border border-amber-500/30">
              <Bike className="w-7 h-7" />
            </div>
            <span className="text-[10px] text-slate-400 mt-1 font-medium">Motor Bakım</span>
          </motion.div>

          {/* Tamir Eden Usta Figürü */}
          <motion.div
            animate={{ rotate: [-6, 6, -6] }}
            transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
            className="flex flex-col items-center"
          >
            <div className="w-14 h-14 rounded-2xl bg-ancar-bordeaux text-ancar-gold flex items-center justify-center border-2 border-ancar-gold shadow-lg">
              <Wrench className="w-8 h-8" />
            </div>
            <span className="text-[10px] text-ancar-gold font-bold mt-1">Usta Aktif</span>
          </motion.div>

          {/* Araba */}
          <motion.div
            animate={{ y: [0, -4, 0] }}
            transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut", delay: 0.3 }}
            className="flex flex-col items-center"
          >
            <div className="w-12 h-12 rounded-xl bg-cyan-500/20 text-cyan-400 flex items-center justify-center border border-cyan-500/30">
              <Car className="w-7 h-7" />
            </div>
            <span className="text-[10px] text-slate-400 mt-1 font-medium">Oto Lifti</span>
          </motion.div>
        </div>
      </div>
    </div>
  );
};