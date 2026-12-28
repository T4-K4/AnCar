import React, { useState, useEffect, useRef, Suspense } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { useGLTF, ContactShadows, Environment, Lightformer } from '@react-three/drei';
import * as THREE from 'three';
import axiosClient from '../api/axiosClient';
import { useAuth } from '../context/AuthContext';
import { MENU, APP } from '../config/texts';
import { 
  DollarSign, 
  TrendingUp, 
  Package, 
  Users, 
  Car, 
  Clock, 
  Wrench, 
  Boxes, 
  PlusCircle, 
  Activity, 
  LogOut, 
  Code2, 
  Cpu, 
  Sparkles,
  ChevronDown
} from 'lucide-react';

import { GarageView } from '../components/manager/GarageView';
import { ShelfView } from '../components/manager/ShelfView';
import { StaffCard } from '../components/manager/StaffCard';
import { VehicleRegisterModal } from '../components/manager/VehicleRegisterModal';

// --- 3D ARABA MODELİ (car.glb) ---
function CarModel({ rotationY }) {
  const { scene } = useGLTF('/car.glb');
  const modelRef = useRef();

  useFrame(() => {
    if (modelRef.current) {
      modelRef.current.rotation.y = THREE.MathUtils.lerp(
        modelRef.current.rotation.y,
        rotationY,
        0.1
      );
    }
  });

  return (
    <primitive 
      ref={modelRef} 
      object={scene} 
      scale={0.82} // Alt kısmın taşmaması için orantılı ölçek
      position={[0, -0.42, 0]} // Modelin zemin yüksekliği
    />
  );
}

useGLTF.preload('/car.glb');

export const ManagerDashboard = () => {
  const { logout } = useAuth();
  
  const [activeTab, setActiveTab] = useState('HOME');
  const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);

  // --- HOME SAYFASI İLERLEME (PROGRESS: 0 -> 1) ---
  const [homeProgress, setHomeProgress] = useState(0);
  const homeContainerRef = useRef(null);

  // --- RAPOR SEKMESİ STATE'LERİ ---
  const [reportData, setReportData] = useState(null);
  const [loadingReport, setLoadingReport] = useState(true);
  const [selectedWheelIndex, setSelectedWheelIndex] = useState(0);
  const raporContainerRef = useRef(null);
  const wheelLockRef = useRef(false);

  // HOME SEKMESİNDE TEKERLEKLE İLERLEME & 360 DERECE DÖNDÜRME
  useEffect(() => {
    const homeEl = homeContainerRef.current;
    if (!homeEl || activeTab !== 'HOME') return;

    const handleHomeWheel = (e) => {
      e.preventDefault();
      const step = (e.deltaY > 0 ? 0.045 : -0.045);
      setHomeProgress((prev) => Math.min(Math.max(prev + step, 0), 1));
    };

    homeEl.addEventListener('wheel', handleHomeWheel, { passive: false });
    return () => homeEl.removeEventListener('wheel', handleHomeWheel);
  }, [activeTab]);

  useEffect(() => {
    if (activeTab === 'HOME') {
      setHomeProgress(0);
    }
  }, [activeTab]);

  // RAPOR VERİSİ
  useEffect(() => {
    const fetchReports = async () => {
      try {
        setLoadingReport(true);
        const res = await axiosClient.get('/reports/wheel');
        if (res.data?.success) setReportData(res.data);
      } catch (err) {
        console.error('Rapor hatası:', err);
      } finally {
        setLoadingReport(false);
      }
    };
    fetchReports();
  }, [activeTab]);

  // RAPOR TEKERLEK KONTROLÜ
  useEffect(() => {
    const container = raporContainerRef.current;
    if (!container || activeTab !== 'RAPOR') return;

    const handleWheel = (e) => {
      e.preventDefault();
      if (wheelLockRef.current) return;
      wheelLockRef.current = true;
      setTimeout(() => { wheelLockRef.current = false; }, 180);

      if (e.deltaY > 0) setSelectedWheelIndex((prev) => (prev + 1) % 6);
      else if (e.deltaY < 0) setSelectedWheelIndex((prev) => (prev - 1 + 6) % 6);
    };

    container.addEventListener('wheel', handleWheel, { passive: false });
    return () => container.removeEventListener('wheel', handleWheel);
  }, [activeTab]);

  // --- ANİMASYON AŞAMALARI HESAPLAMALARI ---
  // 1. Araba Açısı: 0'dan 2*PI'ye (360 Derece)
  const carRotationAngle = homeProgress * (Math.PI * 2);

  // 2. Başlık: progress 0 iken ekranda, tekerlek döndükçe yukarı kaybolur (araba etkilenmez)
  const titleOpacity = Math.max(1 - (homeProgress / 0.30), 0);
  const titleTranslateY = -(homeProgress * 110);

  // 3. Sağ Kart (Vizyonumuz): progress 0.25'te başlar, 0.65'te ekranda
  const rightCardProgress = Math.min(Math.max((homeProgress - 0.25) / 0.40, 0), 1);
  const rightCardOpacity = rightCardProgress;
  const rightCardTranslateX = (1 - rightCardProgress) * 140;

  // 4. Sol Kart (Misyonumuz): progress 0.58'de başlar, 0.98'de ekranda
  const leftCardProgress = Math.min(Math.max((homeProgress - 0.58) / 0.40, 0), 1);
  const leftCardOpacity = leftCardProgress;
  const leftCardTranslateX = -(1 - leftCardProgress) * 140;

  const reportSlices = [
    { 
      id: 'top-parts', 
      label: 'En Çok Satan 5 Parça', 
      val: reportData?.topParts?.[0]?.name?.split('.')[1]?.trim() || 'Veri Bekleniyor', 
      sub: 'Depodaki En Hareketli Parçalar', 
      icon: Package, 
      color: '#f59e0b',
      theme: 'amber',
      details: reportData?.topParts || [{ name: 'Kayıtlı parça yok', count: '-', total: '0 ₺' }]
    },
    { 
      id: 'top-staff', 
      label: 'En Çok İş Yapan Usta', 
      val: reportData?.topTechnician?.title || 'Usta Atanmadı', 
      sub: reportData?.topTechnician?.sub || 'Ayın Personel Lideri', 
      icon: Users, 
      color: '#06b6d4',
      theme: 'cyan',
      details: reportData?.topTechnician?.list || [{ name: 'Personel verisi yok', count: '-', total: '-' }]
    },
    { 
      id: 'top-brands', 
      label: 'En Sık Gelen Araçlar', 
      val: reportData?.topBrands?.[0]?.name?.split('.')[1]?.trim() || 'Araç Yok', 
      sub: 'Garaj Marka/Model Dağılımı', 
      icon: Car, 
      color: '#8b5cf6',
      theme: 'purple',
      details: reportData?.topBrands || [{ name: 'Kayıtlı araç yok', count: '-', total: '-' }]
    },
    { 
      id: 'income', 
      label: 'Toplam Ciro & Hasılat', 
      val: `${Number(reportData?.finance?.gross || 0).toLocaleString('tr-TR')} ₺`, 
      sub: 'İşçilik + Parça Brüt Kasa', 
      icon: DollarSign, 
      color: '#10b981',
      theme: 'green',
      details: [
        { name: 'Toplam İşçilik Hasılatı', count: 'Servis Payı', total: `${Number(reportData?.finance?.labor || 0).toLocaleString('tr-TR')} ₺` },
        { name: 'Yedek Parça Satışları', count: 'Depo Payı', total: `${Number(reportData?.finance?.parts || 0).toLocaleString('tr-TR')} ₺` },
        { name: 'Toplam Brüt Kazanç', count: 'Genel', total: `${Number(reportData?.finance?.gross || 0).toLocaleString('tr-TR')} ₺` }
      ]
    },
    { 
      id: 'net-profit', 
      label: 'Net Kâr & Bakiye', 
      val: `${Number(reportData?.finance?.net || 0).toLocaleString('tr-TR')} ₺`, 
      sub: 'Maliyetler Sonrası Kalan Tutar', 
      icon: TrendingUp, 
      color: '#10b981',
      theme: 'emerald-neon',
      details: [
        { name: 'Brüt Servis Cirosu', count: '+', total: `${Number(reportData?.finance?.gross || 0).toLocaleString('tr-TR')} ₺` },
        { name: 'Parça Satışları', count: '-', total: `${Number(reportData?.finance?.parts || 0).toLocaleString('tr-TR')} ₺` },
        { name: 'Dükkana Kalan Net Bakiye', count: 'Net', total: `${Number(reportData?.finance?.net || 0).toLocaleString('tr-TR')} ₺` }
      ]
    },
    { 
      id: 'avg-time', 
      label: 'Atölye Araç Durumu', 
      val: `${reportData?.statusSummary?.inProgress || 0} Lifte`, 
      sub: 'Kuyruk ve Tamir Aşamaları', 
      icon: Clock, 
      color: '#f43f5e',
      theme: 'rose',
      details: [
        { name: 'Sırada Bekleyen Araçlar', count: 'Giriş Yapıldı', total: `${reportData?.statusSummary?.queued || 0} Adet` },
        { name: 'Tamirdeki / Lifteki Araçlar', count: 'İşlemde', total: `${reportData?.statusSummary?.inProgress || 0} Adet` },
        { name: 'Teslimata Hazır / Bitenler', count: 'Tamamlandı', total: `${reportData?.statusSummary?.completed || 0} Adet` }
      ]
    },
  ];

  const totalSlices = reportSlices.length;
  const prevIndex = (selectedWheelIndex - 1 + totalSlices) % totalSlices;
  const nextIndex = (selectedWheelIndex + 1) % totalSlices;
  const currentSlice = reportSlices[selectedWheelIndex];
  const prevSlice = reportSlices[prevIndex];
  const nextSlice = reportSlices[nextIndex];

  return (
    <div className="h-screen w-screen bg-[#07090e] text-slate-100 flex flex-col font-sans select-none overflow-hidden">
      
      {/* 1. ÜST HUD KONTROL BARI */}
      <header className="shrink-0 w-full pt-6 pb-4 px-4 flex justify-center items-center bg-[#07090e]/90 backdrop-blur-xl z-50">
        <div className="relative flex items-center justify-center filter drop-shadow-[0_12px_30px_rgba(0,0,0,0.9)]">

          {/* SOL KANAT */}
          <div 
            className="relative flex items-center border border-slate-700/80 rounded-l-[32px] overflow-hidden bg-[#0c111d] shadow-[inset_0_1px_2px_rgba(255,255,255,0.08)] z-10"
            style={{
              backgroundImage: `
                radial-gradient(ellipse at center, rgba(30, 41, 59, 0.35) 0%, rgba(11, 16, 28, 0.98) 100%),
                repeating-linear-gradient(45deg, rgba(255, 255, 255, 0.015) 0, rgba(255, 255, 255, 0.015) 2px, transparent 0, transparent 8px)
              `
            }}
          >
            <div className="absolute bottom-0 left-0 right-0 h-[2px] opacity-70 pointer-events-none" style={{ backgroundImage: 'repeating-linear-gradient(45deg, #eab308, #eab308 6px, #0f172a 6px, #0f172a 12px)' }}></div>

            <button
              onClick={() => setIsRegisterModalOpen(true)}
              className="relative group px-9 py-3.5 text-xs font-mono font-bold tracking-widest text-slate-300 hover:text-amber-400 transition-all duration-300 border-r border-slate-800/80 cursor-pointer overflow-hidden flex items-center gap-2.5"
            >
              <PlusCircle className="w-4 h-4 text-amber-500 group-hover:rotate-90 group-hover:scale-110 transition-all duration-300" />
              <span className="relative z-10">{MENU.register}</span>
              <div className="absolute top-0 left-0 right-0 h-[2px] bg-amber-400 scale-x-0 group-hover:scale-x-100 transition-transform duration-300 shadow-[0_0_8px_#f59e0b]"></div>
            </button>

            <button
              onClick={() => setActiveTab('GARAJ')}
              className={`relative group px-9 py-3.5 text-xs font-mono font-bold tracking-widest transition-all duration-300 border-r border-slate-800/80 cursor-pointer overflow-hidden flex items-center gap-2.5 ${
                activeTab === 'GARAJ' ? 'text-amber-400 bg-amber-500/10 shadow-[inset_0_0_20px_rgba(245,158,11,0.18)]' : 'text-slate-300 hover:text-white'
              }`}
            >
              <Wrench className="w-4 h-4" />
              <span className="relative z-10">{MENU.garage}</span>
              {activeTab === 'GARAJ' && <div className="absolute top-0 left-0 right-0 h-[2px] bg-amber-400 shadow-[0_0_10px_#f59e0b]"></div>}
            </button>

            <button
              onClick={() => setActiveTab('DEPO')}
              className={`relative group px-9 py-3.5 text-xs font-mono font-bold tracking-widest transition-all duration-300 cursor-pointer overflow-hidden flex items-center gap-2.5 ${
                activeTab === 'DEPO' ? 'text-amber-400 bg-amber-500/10 shadow-[inset_0_0_20px_rgba(245,158,11,0.18)]' : 'text-slate-300 hover:text-white'
              }`}
            >
              <Boxes className="w-4 h-4" />
              <span className="relative z-10">{MENU.depot}</span>
              {activeTab === 'DEPO' && <div className="absolute top-0 left-0 right-0 h-[2px] bg-amber-400 shadow-[0_0_10px_#f59e0b]"></div>}
            </button>
          </div>

          {/* ORTA LOGO */}
          <div className="relative -mx-3 z-30 flex items-center justify-center shrink-0 w-[80px] h-[80px]">
            <button
              onClick={() => setActiveTab('HOME')}
              title="Ana Vitrin ve 3D Kontrol"
              className={`w-[80px] h-[80px] rounded-full bg-[#0b101c] border-2 p-1 flex items-center justify-center shadow-[0_0_25px_rgba(0,0,0,0.95)] hover:scale-105 active:scale-95 transition-all duration-300 cursor-pointer overflow-hidden group shrink-0 ${
                activeTab === 'HOME' ? 'border-amber-400 shadow-[0_0_25px_rgba(245,158,11,0.5)]' : 'border-slate-700/80 hover:border-amber-400/80'
              }`}
            >
              <div className="w-full h-full rounded-full border border-slate-700 overflow-hidden flex items-center justify-center bg-gradient-to-b from-slate-900 via-[#07090e] to-black">
                <img 
                  src="/logo.png" 
                  alt="AnCar Logo" 
                  className="w-full h-full object-contain p-1.5"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = "/ankara_logo.png";
                  }}
                />
              </div>
            </button>
          </div>

          {/* SAĞ KANAT */}
          <div 
            className="relative flex items-center border border-slate-700/80 rounded-r-[32px] overflow-hidden bg-[#0c111d] shadow-[inset_0_1px_2px_rgba(255,255,255,0.08)] z-10"
            style={{
              backgroundImage: `
                radial-gradient(ellipse at center, rgba(30, 41, 59, 0.35) 0%, rgba(11, 16, 28, 0.98) 100%),
                repeating-linear-gradient(45deg, rgba(255, 255, 255, 0.015) 0, rgba(255, 255, 255, 0.015) 2px, transparent 0, transparent 8px)
              `
            }}
          >
            <div className="absolute bottom-0 left-0 right-0 h-[2px] opacity-70 pointer-events-none" style={{ backgroundImage: 'repeating-linear-gradient(45deg, #eab308, #eab308 6px, #0f172a 6px, #0f172a 12px)' }}></div>

            <button
              onClick={() => setActiveTab('PERSONEL')}
              className={`relative group px-9 py-3.5 text-xs font-mono font-bold tracking-widest transition-all duration-300 border-r border-slate-800/80 cursor-pointer overflow-hidden flex items-center gap-2.5 ${
                activeTab === 'PERSONEL' ? 'text-amber-400 bg-amber-500/10 shadow-[inset_0_0_20px_rgba(245,158,11,0.18)]' : 'text-slate-300 hover:text-white'
              }`}
            >
              <Users className="w-4 h-4" />
              <span className="relative z-10">{MENU.staff}</span>
              {activeTab === 'PERSONEL' && <div className="absolute top-0 left-0 right-0 h-[2px] bg-amber-400 shadow-[0_0_10px_#f59e0b]"></div>}
            </button>

            <button
              onClick={() => setActiveTab('RAPOR')}
              className={`relative group px-9 py-3.5 text-xs font-mono font-bold tracking-widest transition-all duration-300 border-r border-slate-800/80 cursor-pointer overflow-hidden flex items-center gap-2.5 ${
                activeTab === 'RAPOR' ? 'text-amber-400 bg-amber-500/10 shadow-[inset_0_0_20px_rgba(245,158,11,0.18)]' : 'text-slate-300 hover:text-white'
              }`}
            >
              <Activity className="w-4 h-4" />
              <span className="relative z-10">{MENU.report}</span>
              {activeTab === 'RAPOR' && <div className="absolute top-0 left-0 right-0 h-[2px] bg-amber-400 shadow-[0_0_10px_#f59e0b]"></div>}
            </button>

            <button
              onClick={logout}
              className="relative group px-9 py-3.5 text-xs font-mono font-bold tracking-widest text-rose-400 hover:text-rose-300 transition-all duration-300 cursor-pointer overflow-hidden flex items-center gap-2"
            >
              <LogOut className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
              <span className="relative z-10">{MENU.logout}</span>
              <div className="absolute top-0 left-0 right-0 h-[2px] bg-rose-500 scale-x-0 group-hover:scale-x-100 transition-transform duration-300 shadow-[0_0_10px_#f43f5e]"></div>
            </button>
          </div>

        </div>
      </header>

      {/* 2. ANA SAHNE */}
      <main className="flex-1 w-full h-[calc(100vh-100px)] relative overflow-hidden">
        
        {/* --- TAB: HOME --- */}
        {activeTab === 'HOME' && (
          <div 
            ref={homeContainerRef}
            className="w-full h-full relative overflow-hidden flex flex-col justify-between"
          >
            {/* ARKAPLAN AMBİYANS IŞIĞI */}
            <div className="absolute inset-0 pointer-events-none opacity-20 bg-[radial-gradient(#38bdf8_1px,transparent_1px)] [background-size:24px_24px]"></div>
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[850px] h-[520px] bg-cyan-500/10 blur-[170px] rounded-full pointer-events-none"></div>

            {/* A. BAĞIMSIZ SABİT 3D ARABA SAHNESİ (BAŞLIKTAN ASLA ETKİLENMEZ, ALT KISMI TAM GÖRÜNÜR) */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-auto z-10">
              <div className="w-full h-full max-w-5xl max-h-[640px]">
                <Canvas
                  camera={{ position: [0, 1.8, 6.2], fov: 40 }} // Kamera biraz geriye ve yukarı alındı
                  className="w-full h-full cursor-grab active:cursor-grabbing"
                >
                  <ambientLight intensity={1.2} />
                  <spotLight position={[10, 15, 10]} angle={0.3} penumbra={1} intensity={2.5} />
                  <directionalLight position={[-10, 10, -5]} intensity={2.0} color="#38bdf8" />
                  <directionalLight position={[10, -5, 5]} intensity={1.5} color="#f59e0b" />
                  {/* Yansımalar için ışık ortamı tarayıcıda üretilir, internetten dosya indirilmez */}
                  <Environment resolution={256}>
                    <Lightformer intensity={2} position={[0, 5, -9]} scale={[10, 10, 1]} />
                    <Lightformer intensity={2} position={[-5, 1, -1]} rotation-y={Math.PI / 2} scale={[10, 2, 1]} />
                    <Lightformer intensity={2} position={[5, 1, 1]} rotation-y={-Math.PI / 2} scale={[10, 2, 1]} />
                    <Lightformer intensity={1} color="#38bdf8" position={[0, 3, 6]} scale={[10, 3, 1]} />
                  </Environment>

                  <Suspense fallback={null}>
                    <CarModel rotationY={carRotationAngle} />
                  </Suspense>

                  {/* Zemin temas gölgesi (Aracın altını yere tam oturtur) */}
                  <ContactShadows 
                    position={[0, -0.44, 0]} 
                    opacity={0.7} 
                    scale={10} 
                    blur={2.4} 
                    far={4} 
                  />
                </Canvas>
              </div>
            </div>

            {/* B. HOLOGRAMİK BAŞLIK (ABSOLUTE: ARABANIN YERİNİ BOZMAZ, SADECE KENDİSİ YUKARI SÜZÜLÜR) */}
            <div 
              className="absolute top-6 inset-x-0 mx-auto text-center z-30 pointer-events-none transition-transform duration-75"
              style={{
                opacity: titleOpacity,
                transform: `translateY(${titleTranslateY}px)`,
                pointerEvents: 'none'
              }}
            >
              <div className="inline-flex items-center gap-2.5 px-5 py-1.5 rounded-full bg-[#0c1626]/85 border border-cyan-500/40 text-cyan-300 text-[11px] font-mono tracking-[0.28em] uppercase shadow-[0_0_20px_rgba(6,182,212,0.35)] backdrop-blur-md mb-2">
                <Sparkles className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
                <span>{APP.managerBadge}</span>
              </div>

              <h1 
                className="text-3xl sm:text-4xl md:text-5xl font-black tracking-wider uppercase font-mono relative text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-white to-amber-400"
                style={{
                  filter: 'drop-shadow(0 0 25px rgba(6, 182, 212, 0.45)) drop-shadow(0 0 45px rgba(245, 158, 11, 0.25))'
                }}
              >
                {APP.managerTitle}
              </h1>

              <div className="flex items-center justify-center gap-2 mt-2 text-xs font-mono text-slate-400">
                <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping"></span>
                <span>{APP.managerHint}</span>
                <ChevronDown className="w-4 h-4 text-amber-400 animate-bounce" />
              </div>
            </div>

            {/* C. SOL VE SAĞ KARTLAR (Z-30: ARABANIN ÜZERİNDE / YANINDA DÜZGÜNCE KONUMLANIR) */}
            <div className="relative w-full flex-1 flex items-center justify-between max-w-7xl mx-auto z-20 px-8 pointer-events-none">

              {/* SOL KART: MİSYONUMUZ (EN SON SOLDAN İÇERİ SÜZÜLÜR) */}
              <div 
                className="w-80 p-6 rounded-3xl bg-[#0c111d]/90 border border-cyan-500/40 backdrop-blur-xl shadow-[0_0_35px_rgba(6,182,212,0.18)] transition-all duration-75 relative z-30"
                style={{
                  opacity: leftCardOpacity,
                  transform: `translateX(${leftCardTranslateX}px)`,
                  pointerEvents: leftCardOpacity > 0.4 ? 'auto' : 'none'
                }}
              >
                <div className="w-10 h-10 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 mb-3 shadow-[0_0_15px_rgba(6,182,212,0.3)]">
                  <Code2 className="w-5 h-5" />
                </div>
                <span className="text-[10px] font-mono text-cyan-400 font-bold tracking-widest uppercase block">MİMARİ & YAZILIM</span>
                <h3 className="text-xl font-black text-white mt-1 mb-2">Misyonumuz</h3>
                <p className="text-slate-300 text-xs leading-relaxed font-sans">
                  Otomotiv servis ağlarına milisaniyelik veri akışı, hatasız yedek parça optimizasyonu ve en üst düzey kullanıcı deneyimi sunan yeni nesil dijital yönetim altyapısını inşa etmek.
                </p>
                <div className="mt-4 pt-3 border-t border-slate-800 text-[10px] font-mono text-slate-500 flex justify-between">
                  <span>Stack: React • Node • Prisma</span>
                  <span className="text-cyan-400 font-bold">AnCar Core</span>
                </div>
              </div>

              {/* SAĞ KART: VİZYONUMUZ (İLK ÖNCE SAĞDAN İÇERİ SÜZÜLÜR) */}
              <div 
                className="w-80 p-6 rounded-3xl bg-[#0c111d]/90 border border-amber-500/40 backdrop-blur-xl shadow-[0_0_35px_rgba(245,158,11,0.18)] transition-all duration-75 relative z-30 text-right flex flex-col items-end"
                style={{
                  opacity: rightCardOpacity,
                  transform: `translateX(${rightCardTranslateX}px)`,
                  pointerEvents: rightCardOpacity > 0.4 ? 'auto' : 'none'
                }}
              >
                <div className="w-10 h-10 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 mb-3 shadow-[0_0_15px_rgba(245,158,11,0.3)]">
                  <Cpu className="w-5 h-5" />
                </div>
                <span className="text-[10px] font-mono text-amber-400 font-bold tracking-widest uppercase block">DİJİTAL DÖNÜŞÜM</span>
                <h3 className="text-xl font-black text-white mt-1 mb-2">Vizyonumuz</h3>
                <p className="text-slate-300 text-xs leading-relaxed font-sans text-right">
                  Geleneksel oto sanayi işleyişini; yapay zekâ destekli analizler, 3D interaktif modellemeler ve otonom stok yönetimi ile küresel ölçekte standartlaştırılmış bir SaaS platformuna dönüştürmek.
                </p>
                <div className="mt-4 pt-3 border-t border-slate-800 text-[10px] font-mono text-slate-500 flex justify-between w-full">
                  <span className="text-amber-400 font-bold">Dev Team</span>
                  <span>Future of Mobility</span>
                </div>
              </div>

            </div>

            {/* D. ALT İLERLEME GÖSTERGESİ */}
            <div className="z-20 flex flex-col items-center gap-1.5 pb-3">
              <div className="w-48 h-1 rounded-full bg-slate-800/80 overflow-hidden border border-slate-700/50">
                <div 
                  className="h-full bg-gradient-to-r from-cyan-400 to-amber-400 transition-all duration-75"
                  style={{ width: `${Math.round(homeProgress * 100)}%` }}
                ></div>
              </div>
              <span className="text-[10px] font-mono text-slate-500">
                Rotasyon: %{Math.round(homeProgress * 100)} • 360° Sinematik Vitrin
              </span>
            </div>
          </div>
        )}

        {/* --- DİĞER SEKMELER (GARAJ, DEPO, PERSONEL, RAPOR) --- */}
        {activeTab === 'GARAJ' && (
          <div className="h-full overflow-y-auto max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
            <GarageView />
          </div>
        )}

        {activeTab === 'DEPO' && (
          <div className="h-full overflow-y-auto max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
            <ShelfView />
          </div>
        )}

        {activeTab === 'PERSONEL' && (
          <div className="h-full overflow-y-auto max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
            <StaffCard />
          </div>
        )}

        {activeTab === 'RAPOR' && (
          <div 
            ref={raporContainerRef}
            className="w-full h-full flex flex-col items-center justify-center relative overflow-hidden px-4"
            style={{ perspective: '1200px' }}
          >
            <div 
              className={`absolute w-[700px] h-[500px] rounded-full blur-[140px] pointer-events-none transition-all duration-700 opacity-25 ${
                currentSlice.theme === 'emerald-neon' ? 'bg-emerald-500' :
                currentSlice.theme === 'rose' ? 'bg-rose-600' :
                currentSlice.theme === 'cyan' ? 'bg-cyan-500' :
                currentSlice.theme === 'amber' ? 'bg-amber-500' : 'bg-purple-600'
              }`}
            ></div>

            <div className="text-center z-30 mb-6 transition-all duration-300">
              <span className="text-[11px] font-mono tracking-widest text-slate-400 uppercase block mb-1">
                SERVİS VE PERFORMANS KADRANI
              </span>
              <h2 
                className="text-2xl sm:text-3xl font-black font-mono tracking-wider transition-colors duration-300"
                style={{ color: currentSlice.color }}
              >
                {currentSlice.label.toUpperCase()}
              </h2>
            </div>

            <div className="relative w-full max-w-6xl flex flex-col lg:flex-row items-center justify-center gap-12 z-20">
              <div className="relative shrink-0 w-80 h-80 sm:w-96 sm:h-96 flex items-center justify-center">
                <div className="absolute inset-0 rounded-full border-4 border-slate-800 bg-[#0b101c]/80 shadow-[0_0_60px_rgba(0,0,0,0.95)] backdrop-blur-md"></div>
                {reportSlices.map((slice, index) => {
                  const angle = index * (360 / reportSlices.length);
                  const isSelected = selectedWheelIndex === index;
                  const IconComponent = slice.icon;

                  return (
                    <button
                      key={slice.id}
                      onClick={() => setSelectedWheelIndex(index)}
                      style={{
                        transform: `rotate(${angle}deg) translate(142px) rotate(-${angle}deg)`
                      }}
                      className={`absolute w-14 h-14 sm:w-16 sm:h-16 rounded-2xl flex flex-col items-center justify-center transition-all duration-300 cursor-pointer border-2 shadow-2xl ${
                        isSelected
                          ? 'scale-125 border-amber-400 bg-amber-500/25 text-amber-300 shadow-[0_0_30px_rgba(245,158,11,0.7)] z-20'
                          : 'border-slate-700 bg-slate-900/90 text-slate-400 hover:text-white hover:border-slate-500 z-10'
                      }`}
                    >
                      <IconComponent className="w-6 h-6 stroke-[2.2]" />
                    </button>
                  );
                })}

                <div className="w-48 h-48 rounded-full bg-[#07090e] border-2 border-slate-700 flex flex-col items-center justify-center p-4 text-center z-20 shadow-inner">
                  <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest block mb-1">
                    {currentSlice.label}
                  </span>
                  <span 
                    className="text-2xl font-black font-mono tracking-tight"
                    style={{ color: currentSlice.color }}
                  >
                    {currentSlice.val}
                  </span>
                  <span className="text-[10px] text-slate-500 font-mono mt-1 line-clamp-1">
                    {currentSlice.sub}
                  </span>
                </div>
              </div>

              <div 
                className="relative w-full max-w-xl h-[400px] flex items-center justify-center"
                style={{ transformStyle: 'preserve-3d' }}
              >
                <div 
                  className="absolute inset-x-0 p-5 rounded-3xl bg-[#0b101c]/40 border border-slate-800/40 text-slate-500 pointer-events-none"
                  style={{
                    transform: 'translateY(-140px) translateZ(-160px) rotateX(24deg) scale(0.85)',
                    opacity: 0.25,
                    filter: 'blur(1.5px)'
                  }}
                >
                  <div className="flex justify-between items-center pb-2 border-b border-slate-800">
                    <span className="text-xs font-mono uppercase">{prevSlice.label}</span>
                    <span className="text-xs font-mono">{prevSlice.val}</span>
                  </div>
                </div>

                <div 
                  className={`relative w-full p-6 sm:p-7 rounded-3xl bg-[#0b101c]/90 border-2 transition-all duration-500 backdrop-blur-xl shadow-2xl z-30 ${
                    currentSlice.theme === 'emerald-neon' ? 'border-emerald-500/80 shadow-[0_0_35px_rgba(16,185,129,0.3)]' :
                    currentSlice.theme === 'rose' ? 'border-rose-500/80 shadow-[0_0_35px_rgba(244,63,94,0.3)]' :
                    currentSlice.theme === 'cyan' ? 'border-cyan-400/80 shadow-[0_0_35px_rgba(6,182,212,0.3)]' :
                    currentSlice.theme === 'amber' ? 'border-amber-400/80 shadow-[0_0_35px_rgba(245,158,11,0.3)]' :
                    'border-purple-500/80 shadow-[0_0_35px_rgba(139,92,246,0.3)]'
                  }`}
                >
                  <div className="flex items-center justify-between border-b border-slate-800/80 pb-4 mb-4">
                    <div className="flex items-center gap-3">
                      <div 
                        className="w-10 h-10 rounded-2xl flex items-center justify-center shadow-lg"
                        style={{ backgroundColor: `${currentSlice.color}22`, border: `1px solid ${currentSlice.color}55` }}
                      >
                        {React.createElement(currentSlice.icon, { className: 'w-5 h-5', style: { color: currentSlice.color } })}
                      </div>
                      <div>
                        <h4 className="text-lg font-black text-white tracking-wide">
                          {currentSlice.label}
                        </h4>
                        <span className="text-[11px] font-mono text-slate-400">{currentSlice.sub}</span>
                      </div>
                    </div>
                    <span 
                      className="px-3 py-1 rounded-xl text-xs font-mono font-black border"
                      style={{ 
                        color: currentSlice.color, 
                        borderColor: `${currentSlice.color}44`,
                        backgroundColor: `${currentSlice.color}15`
                      }}
                    >
                      {currentSlice.val}
                    </span>
                  </div>

                  <div className="space-y-2.5">
                    {loadingReport ? (
                      <div className="py-8 text-center text-slate-500 font-mono text-xs">Veriler veritabanından çekiliyor...</div>
                    ) : (
                      currentSlice.details.map((item, idx) => (
                        <div 
                          key={idx} 
                          className="flex items-center justify-between p-3 rounded-2xl bg-slate-900/70 border border-slate-800/90 text-xs font-mono hover:border-slate-700 transition-colors"
                        >
                          <span className="text-slate-200 font-bold">{item.name}</span>
                          <div className="flex items-center gap-4">
                            <span className="text-slate-400">{item.count}</span>
                            <strong className="text-white font-black" style={{ color: currentSlice.color }}>
                              {item.total}
                            </strong>
                          </div>
                        </div>
                      ))
                    )}
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-800/60 flex items-center justify-between text-[10px] font-mono text-slate-500">
                    <span>* PostgreSQL / Prisma canlı bağlı</span>
                    <span>Tekerleği çevirerek devam edin ➔</span>
                  </div>
                </div>

                <div 
                  className="absolute inset-x-0 p-5 rounded-3xl bg-[#0b101c]/40 border border-slate-800/40 text-slate-500 pointer-events-none"
                  style={{
                    transform: 'translateY(140px) translateZ(-160px) rotateX(-24deg) scale(0.85)',
                    opacity: 0.25,
                    filter: 'blur(1.5px)'
                  }}
                >
                  <div className="flex justify-between items-center pb-2 border-b border-slate-800">
                    <span className="text-xs font-mono uppercase">{nextSlice.label}</span>
                    <span className="text-xs font-mono">{nextSlice.val}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* ARAÇ KAYIT MODALI */}
      {isRegisterModalOpen && (
        <VehicleRegisterModal 
          isOpen={isRegisterModalOpen} 
          onClose={() => setIsRegisterModalOpen(false)} 
        />
      )}

    </div>
  );
};

export default ManagerDashboard;