import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

import LoginPage from './pages/Auth/LoginPage';
import RegisterPage from './pages/Auth/RegisterPage';
import AdminDashboard from './pages/Admin/AdminDashboard';
import CollectorDashboard from './pages/Collector/CollectorDashboard';
import FarmerDashboard from './pages/Farmer/FarmerDashboard';
import FarmLogPage from './pages/FarmLogPage';
import HistoryPage from './pages/Farmer/HistoryPage';
import FarmerLayout from './components/FarmerLayout';
import ProfilePage from './pages/Farmer/ProfilePage';

/**
 * @desc Lapis Satpam Render React. Menjaga halaman agar tetap higienis dari pendatang buta / salah kelas.
 */
const ProtectedRoute = ({ children, allowedRoles }) => {
  const token = localStorage.getItem('panenmas_token');
  const role = localStorage.getItem('panenmas_role');

  if (!token) return <Navigate to="/login" replace />;
  if (allowedRoles && !allowedRoles.includes(role)) return <Navigate to="/" replace />; // Salah kamar 

  return children;
};

/**
 * @desc Komutator Jalur (Relay Switch). Mengarahkan pengguna absolut ke Istana/Kastanya masing-masing pasca Login/Refresh.
 */
const RootRedirect = () => {
  const token = localStorage.getItem('panenmas_token');
  const role = localStorage.getItem('panenmas_role');

  if (!token) return <Navigate to="/login" replace />;
  
  if (role === 'ADMIN') return <Navigate to="/admin" replace />;
  if (role === 'COLLECTOR') return <Navigate to="/collector" replace />;
  if (role === 'FARMER') return <Navigate to="/farmer" replace />;
  
  return <Navigate to="/login" replace />; 
};

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<RootRedirect />} />
        
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        
        {/* === KAMAR ADMINISTRATIF DESA (DESKTOP) === */}
        <Route path="/admin" element={
          <ProtectedRoute allowedRoles={['ADMIN']}><AdminDashboard /></ProtectedRoute>
        } />
        
        {/* === KAMAR PENGINTAIAN PASAR (MOBILE) === */}
        <Route path="/collector" element={
          <ProtectedRoute allowedRoles={['COLLECTOR']}><CollectorDashboard /></ProtectedRoute>
        } />

        {/* === KAMAR KARYA PETANI MURNI (MOBILE / OFFLINE) === */}
        <Route path="/farmer" element={<ProtectedRoute allowedRoles={['FARMER']}><FarmerLayout /></ProtectedRoute>}>
           <Route index element={<FarmerDashboard />} />
           <Route path="log" element={<FarmLogPage />} />
           <Route path="history" element={<HistoryPage />} />
           <Route path="profile" element={<ProfilePage />} />
        </Route>

        {/* Penangkap tersesat alam semesta PWA */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
