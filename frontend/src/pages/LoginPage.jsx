import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axiosClient from '../api/axiosClient';
import { useAuth } from '../context/AuthContext';
import { Lock, User, ArrowRight, Eye, EyeOff, AlertCircle } from 'lucide-react';

export const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  
  const [identifier, setIdentifier] = useState('');
  const [secret, setSecret] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  

  // Hata mesajı çıktığında 3 saniye sonra otomatik kaybolsun
  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => {
        setError('');
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [error]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await axiosClient.post('/auth/login', {
        identifier: identifier.trim(),
        secret: secret.trim(),
      });

      await login(res.data, res.data.token);
      navigate('/welcome'); // Rolüne göre kendi paneline yönlenir
    } catch (err) {
      setError(err.response?.data?.message || 'Hatalı kullanıcı adı veya şifre.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#07090e] flex flex-col justify-center items-center p-4 relative overflow-hidden font-sans select-none">
      
      {/* Arka plan derinlik ışıkları */}
      <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[38rem] h-[20rem] bg-rose-950/20 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute -bottom-40 left-1/2 -translate-x-1/2 w-[38rem] h-[20rem] bg-slate-900/40 rounded-full blur-[140px] pointer-events-none" />

      {/* ÜST MARKA LOGOSU & ŞİRKET İSMİ */}
      <header className="relative z-10 mb-6 flex flex-col items-center">
        <div className="w-24 h-24 rounded-full bg-slate-900/90 border border-amber-500/30 p-2 shadow-2xl flex items-center justify-center backdrop-blur-md mb-3 ring-1 ring-white/10">
          <img
            src="/logo.png"
            alt="AnCar"
            className="w-full h-full object-contain"
            onError={(e) => {
              e.target.src = 'https://upload.wikimedia.org/wikipedia/tr/6/6b/Ankara_%C3%9Cniversitesi_logosu.png';
            }}
          />
        </div>
        <h1 className="text-3xl font-black tracking-wider text-white">
          An<span className="text-amber-400">Car</span>
        </h1>
        <p className="text-xs text-slate-400 tracking-widest uppercase mt-1 font-medium">
          Teknik Servis & Araç Bakım Otomasyonu
        </p>
      </header>

      {/* SAYFA ORTASINDAKİ SABİT BOYUTLU KUTU */}
      <main className="w-full max-w-md relative z-10">
        <div className="bg-slate-900/70 border border-slate-800 rounded-3xl p-8 sm:p-10 shadow-[0_20px_60px_-15px_rgba(0,0,0,0.9)] backdrop-blur-xl relative min-h-[420px] flex flex-col justify-between">
          
          {/* GEÇİCİ VE KUTUYU ESNETMEYEN HATA BİLDİRİMİ (TOAST) */}
          {error && (
            <div className="absolute -top-12 left-0 right-0 mx-auto w-11/12 p-3 rounded-2xl bg-rose-950/90 border border-rose-800 text-rose-200 text-xs flex items-center justify-center gap-2 shadow-2xl transition-all duration-300 animate-bounce">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
              <span>{error}</span>
            </div>
          )}

          <div className="mb-6 text-center">
            <h2 className="text-xl font-bold text-white tracking-tight">Sisteme Giriş Yap</h2>
            <p className="text-xs text-slate-400 mt-1">Lütfen bilgilerinizi eksiksiz girin</p>
          </div>

          {/* GİRİŞ FORMU */}
            <form onSubmit={handleLogin} className="space-y-5 flex-1 flex flex-col justify-center">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-2 uppercase tracking-wider">
                  Kullanıcı Adı
                </label>
                <div className="relative">
                  <User className="w-4 h-4 absolute left-4 top-3.5 text-slate-500" />
                  <input
                    type="text"
                    required
                    placeholder="Kullanıcı Adı"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    className="w-full bg-slate-950/80 border border-slate-800 rounded-2xl pl-11 pr-4 py-3 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:border-amber-400/80 focus:ring-1 focus:ring-amber-400/30 transition-all font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-2 uppercase tracking-wider">
                  Şifre
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 absolute left-4 top-3.5 text-slate-500" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    placeholder="Şifre"
                    value={secret}
                    onChange={(e) => setSecret(e.target.value)}
                    className="w-full bg-slate-950/80 border border-slate-800 rounded-2xl pl-11 pr-12 py-3 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:border-amber-400/80 focus:ring-1 focus:ring-amber-400/30 transition-all font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-3.5 text-slate-500 hover:text-slate-300 transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full mt-2 py-3.5 px-6 rounded-2xl bg-gradient-to-r from-rose-900 to-amber-900 hover:from-rose-800 hover:to-amber-800 text-white font-bold text-sm shadow-xl border border-amber-400/30 flex items-center justify-center gap-2 group transition-all duration-200 cursor-pointer"
              >
                <span>{loading ? 'Doğrulanıyor...' : 'Giriş Yap'}</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
            </form>

        </div>
      </main>

    </div>
  );
};