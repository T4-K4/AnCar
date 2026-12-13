import React from 'react';
import { useAuth } from '../context/AuthContext';

// Usta paneli: şimdilik sadece karşılama ve çıkış
export const TechnicianDashboard = () => {
  // Giriş yapan kullanıcı ve çıkış fonksiyonu AuthContext'ten gelir
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen bg-[#07090e] text-white p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-amber-400">Usta Paneli</h1>
          <p className="text-gray-400 mt-1">Hoş geldin, {user?.fullName}</p>
        </div>

        {/* logout: token'ı siler ve /login'e yönlendirir */}
        <button
          onClick={logout}
          className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 font-semibold"
        >
          Çıkış Yap
        </button>
      </div>

      <p className="text-gray-500">Atanmış araçlar burada listelenecek.</p>
    </div>
  );
};