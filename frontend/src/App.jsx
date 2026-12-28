import React, { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { APP } from './config/texts';

// Her sayfa sadece açıldığında yüklenir. Böylece giriş ekranı 3D modelleri beklemez.
const LoginPage = lazy(() => import('./pages/LoginPage').then((m) => ({ default: m.LoginPage })));
const ManagerDashboard = lazy(() => import('./pages/ManagerDashboard').then((m) => ({ default: m.ManagerDashboard })));
const TechnicianDashboard = lazy(() => import('./pages/TechnicianDashboard').then((m) => ({ default: m.TechnicianDashboard })));
const CustomerDashboard = lazy(() => import('./pages/CustomerDashboard').then((m) => ({ default: m.CustomerDashboard })));

// Hangi rol hangi sayfayı görür
const PAGES = {
  MANAGER: { path: '/manager', element: <ManagerDashboard /> },
  TECHNICIAN: { path: '/technician', element: <TechnicianDashboard /> },
  CUSTOMER: { path: '/customer', element: <CustomerDashboard /> }
};

const Loading = () => (
  <div className="min-h-screen bg-[#07090e] flex items-center justify-center text-amber-400 font-mono">
    {APP.loading}
  </div>
);

function AppRoutes() {
  const { user, loading } = useAuth();
  if (loading) return <Loading />;

  const home = user ? PAGES[user.role]?.path || '/login' : '/login';

  return (
    <Suspense fallback={<Loading />}>
      <Routes>
        <Route path="/login" element={user ? <Navigate to={home} replace /> : <LoginPage />} />
        {Object.entries(PAGES).map(([role, page]) => (
          <Route
            key={role}
            path={`${page.path}/*`}
            element={user?.role === role ? page.element : <Navigate to="/login" replace />}
          />
        ))}
        <Route path="*" element={<Navigate to={home} replace />} />
      </Routes>
    </Suspense>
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
