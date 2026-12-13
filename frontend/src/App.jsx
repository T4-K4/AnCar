import { TechnicianDashboard } from './pages/TechnicianDashboard';
import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';

import { LoginPage } from './pages/LoginPage';
import { ManagerDashboard } from './pages/ManagerDashboard';
import { CustomerDashboard } from './pages/CustomerDashboard';

const homePathFor = (role) => {
  if (role === 'MANAGER') return '/manager';
  // buraya: rol TECHNICIAN ise '/technician' döndür
  return '/customer';
};

function AppRoutes() {
  const auth = useAuth();
  const user = auth?.user;
  const loading = auth?.loading;

  if (loading) {
    return (
      <div className="min-h-screen bg-[#07090e] flex items-center justify-center text-amber-400 font-mono">
        AnCar Yükleniyor...
      </div>
    );
  }

  return (
    <Routes>
      <Route 
        path="/login" 
        element={
          user ? (
            <Navigate to={user.role === 'MANAGER' ? '/manager' : '/customer'} replace />
          ) : (
            <LoginPage />
          )
        } 
      />
      <Route 
        path="/manager/*" 
        element={user?.role === 'MANAGER' ? <ManagerDashboard /> : <Navigate to="/login" replace />} 
      />
      <Route 
        path="/customer/*" 
        element={user?.role === 'CUSTOMER' ? <CustomerDashboard /> : <Navigate to="/login" replace />} 
      />
       <Route 
        path="/technician/*" 
        element={user?.role === 'TECHNICIAN' ? <TechnicianDashboard /> : <Navigate to="/login" replace />} 
      />
      <Route 
        path="*" 
        element={<Navigate to={!user ? '/login' : user.role === 'MANAGER' ? '/manager' : '/customer'} replace />} 
      />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}