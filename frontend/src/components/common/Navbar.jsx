import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

export const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const currentTab = searchParams.get('tab');

  const handleLogout = (e) => {
    e.preventDefault();
    localStorage.clear();
    sessionStorage.clear();
    navigate('/login');
  };

  const isCurrent = (path, tabName = null) => {
    if (tabName) {
      return location.pathname === path && currentTab === tabName;
    }
    return location.pathname === path && !currentTab;
  };

  const getCellClass = (path, tabName = null) => `
    flex-1 h-full flex items-center justify-center font-bold text-xs sm:text-sm tracking-wider uppercase transition-colors duration-150 cursor-pointer select-none text-center px-2
    ${isCurrent(path, tabName)
      ? 'bg-amber-500/20 text-amber-400 font-black' 
      : 'text-slate-200 hover:bg-slate-800/80 hover:text-white'}
  `;

  return (
    <header className="fixed top-6 left-0 w-full z-50 px-4 sm:px-12 pointer-events-none">
      <div className="max-w-7xl mx-auto h-16 flex items-center relative pointer-events-auto">

        {/* SOL BLOK: ARAÇ KAYIT | GARAJ | DEPO */}
        <div className="flex-1 h-full flex items-center bg-[#07090e]/95 backdrop-blur-md border-2 border-slate-700/90 divide-x-2 divide-slate-700/90 shadow-2xl rounded-l-xl overflow-hidden">
          <button 
            type="button" 
            onClick={() => navigate('/manager?tab=register')} 
            className={getCellClass('/manager', 'register')}
          >
            araç kayıt
          </button>
          
          <button 
            type="button" 
            onClick={() => navigate('/technician')} 
            className={getCellClass('/technician')}
          >
            garaj
          </button>
          
          <button 
            type="button" 
            onClick={() => navigate('/manager?tab=stock')} 
            className={getCellClass('/manager', 'stock')}
          >
            depo
          </button>
        </div>

        {/* ORTA: BÜYÜK YUVARLAK LOGO (SADECE KARŞILAMA / ARABAYA DÖNER) */}
        <div className="relative flex-shrink-0 w-32 sm:w-36 flex items-center justify-center z-50">
          <button
            type="button"
            onClick={() => navigate('/welcome')}
            title="Ana Karşılama Ekranı"
            className="w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-[#07090e] border-2 border-slate-400/90 shadow-[0_0_35px_rgba(0,0,0,0.9)] hover:scale-105 active:scale-95 transition-all duration-200 flex items-center justify-center p-3 cursor-pointer"
          >
            <img
              src="/logo.png"
              alt="AnCar"
              className="w-full h-full object-contain filter drop-shadow-md"
              onError={(e) => {
                e.target.src = '/logo512.png';
              }}
            />
          </button>
        </div>

        {/* SAĞ BLOK: PERSONEL | RAPOR | ÇIKIŞ */}
        <div className="flex-1 h-full flex items-center bg-[#07090e]/95 backdrop-blur-md border-2 border-slate-700/90 divide-x-2 divide-slate-700/90 shadow-2xl rounded-r-xl overflow-hidden">
          <button 
            type="button" 
            onClick={() => navigate('/manager?tab=staff')} 
            className={getCellClass('/manager', 'staff')}
          >
            personel
          </button>
          
          <button 
            type="button" 
            onClick={() => navigate('/analytics')} 
            className={getCellClass('/analytics')}
          >
            rapor
          </button>
          
          <button 
            type="button" 
            onClick={handleLogout} 
            className="flex-1 h-full flex items-center justify-center font-bold text-xs sm:text-sm tracking-wider uppercase text-rose-400 hover:bg-rose-950/40 hover:text-rose-200 transition-colors duration-150 cursor-pointer select-none"
          >
            çıkış
          </button>
        </div>

      </div>
    </header>
  );
};