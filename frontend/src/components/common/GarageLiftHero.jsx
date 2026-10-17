import React, { useRef, useState, useEffect, Suspense } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { Canvas, useFrame } from '@react-three/fiber';
import { PerspectiveCamera, useGLTF, Environment, ContactShadows } from '@react-three/drei';
import * as THREE from 'three';

const FixedRotatingCar = ({ scrollProgress = 0 }) => {
  const carRef = useRef();
  const { scene } = useGLTF('/car.glb');

  useFrame(() => {
    if (carRef.current) {
      const targetRotation = scrollProgress * Math.PI * 2;
      carRef.current.rotation.y = THREE.MathUtils.lerp(
        carRef.current.rotation.y,
        targetRotation,
        0.12
      );
    }
  });

  return (
    // Arabayı yukarı aldık (y: 0.35) ve boyutunu bir tık büyüttük (scale: 0.95)
    <group position={[0, 0.35, 0]}>
      <group ref={carRef}>
        <primitive object={scene} scale={0.95} position={[0, 0, 0]} />
      </group>

      {/* Araba altı zemin gölgesi */}
      <ContactShadows 
        position={[0, -0.02, 0]} 
        opacity={0.85} 
        scale={11} 
        blur={1.6} 
        far={3.0} 
      />
    </group>
  );
};

export const GarageLiftHero = () => {
  const containerRef = useRef(null);
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
    window.scrollTo(0, 0);
  }, []);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"]
  });

  useEffect(() => {
    const unsub = scrollYProgress.on('change', (val) => setScrollProgress(val));
    return () => unsub();
  }, [scrollYProgress]);

  const titleOpacity = useTransform(scrollYProgress, [0, 0.16], [1, 0]);
  const titleY = useTransform(scrollYProgress, [0, 0.16], [0, -50]);

  const showCards = scrollProgress > 0.22;

  return (
    <div ref={containerRef} className="relative w-full h-[250vh] bg-[#07090e] select-none">
      
      <div className="fixed inset-0 w-full h-full pointer-events-none flex items-center justify-center overflow-hidden">
        
        {/* Arka Plan */}
        <div className="absolute inset-0 z-0 pointer-events-none">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_#162032_0%,#0c121d_55%,#04060a_100%)] opacity-95" />
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#33415512_1px,transparent_1px),linear-gradient(to_bottom,#33415512_1px,transparent_1px)] bg-[size:48px_48px] opacity-35" />
        </div>

        {/* 1. HOŞ GELDİNİZ BAŞLIĞI */}
        <motion.div 
          style={{ opacity: titleOpacity, y: titleY }}
          className="absolute z-20 text-center pointer-events-none top-24 sm:top-28 px-4 flex flex-col items-center"
        >
          <span className="text-5xl sm:text-8xl lg:text-9xl font-black uppercase tracking-widest text-transparent bg-clip-text bg-gradient-to-b from-cyan-400/25 via-blue-500/10 to-transparent drop-shadow-[0_0_35px_rgba(34,211,238,0.25)]">
            ANCAR
          </span>
          <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black text-white tracking-wide -mt-6 sm:-mt-10 drop-shadow-[0_4px_16px_rgba(0,0,0,0.9)]">
            Yönetim Paneline Hoş Geldiniz
          </h1>
          <div className="mt-3 w-40 h-1 bg-gradient-to-r from-transparent via-cyan-400 to-transparent opacity-80" />
        </motion.div>

        {/* 2. 3D ARABA SAHNESİ */}
        <div className="w-full h-full z-10 pointer-events-none flex items-center justify-center">
          <Canvas shadows className="w-full h-full">
            <PerspectiveCamera makeDefault position={[0, 1.4, 7.2]} fov={38} />
            
            <Environment preset="city" />
            <ambientLight intensity={1.4} />
            <directionalLight position={[6, 12, 6]} intensity={3.0} castShadow />
            <directionalLight position={[-6, 8, -6]} intensity={1.8} color="#93c5fd" />
            <spotLight position={[0, 9, 0]} intensity={2.2} color="#ffffff" angle={0.65} />

            <Suspense fallback={null}>
              <FixedRotatingCar scrollProgress={scrollProgress} />
            </Suspense>
          </Canvas>
        </div>

        {/* 3. MİSYON VE VİZYON */}
        <div className="absolute inset-0 pointer-events-none flex items-center justify-between px-6 sm:px-16 z-30">
          
          <div className="w-80 sm:w-96">
            <motion.div
              initial={{ opacity: 0, x: -120 }}
              animate={showCards ? { opacity: 1, x: 0 } : { opacity: 0, x: -120 }}
              transition={{ duration: 0.6, ease: "easeOut" }}
              className="bg-[#0b101c]/95 border-2 border-cyan-400/80 rounded-3xl p-6 shadow-[0_0_35px_rgba(34,211,238,0.3)] backdrop-blur-xl pointer-events-auto"
            >
              <div className="flex items-center gap-3 mb-3">
                <div className="w-3 h-3 rounded-full bg-cyan-400 animate-pulse shadow-[0_0_10px_#22d3ee]" />
                <h3 className="text-sm font-black uppercase tracking-widest text-cyan-400">Vizyonumuz</h3>
              </div>
              <p className="text-xs sm:text-sm text-slate-200 leading-relaxed font-medium">
                Otomotiv servis ve bakım ekosisteminde yeni nesil telemetri, yapay zeka destekli stok ve sıfır hata prensibiyle Türkiye'nin en güvenilir ve teknolojik filo servis yönetim ağı olmak.
              </p>
            </motion.div>
          </div>

          <div className="w-80 sm:w-96">
            <motion.div
              initial={{ opacity: 0, x: 120 }}
              animate={showCards ? { opacity: 1, x: 0 } : { opacity: 0, x: 120 }}
              transition={{ duration: 0.6, ease: "easeOut" }}
              className="bg-[#0b101c]/95 border-2 border-amber-400/80 rounded-3xl p-6 shadow-[0_0_35px_rgba(251,191,36,0.3)] backdrop-blur-xl pointer-events-auto"
            >
              <div className="flex items-center gap-3 mb-3">
                <div className="w-3 h-3 rounded-full bg-amber-400 animate-pulse shadow-[0_0_10px_#fbbf24]" />
                <h3 className="text-sm font-black uppercase tracking-widest text-amber-400">Misyonumuz</h3>
              </div>
              <p className="text-xs sm:text-sm text-slate-200 leading-relaxed font-medium">
                Her araca cerrahi hassasiyetle yaklaşarak usta tecrübesini dijital şeffaflıkla birleştirmek; araç sahiplerine güven, servis operasyonlarına ise kesintisiz hız ve maliyet avantajı sağlamak.
              </p>
            </motion.div>
          </div>

        </div>

      </div>
    </div>
  );
};

useGLTF.preload('/car.glb');