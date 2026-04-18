import React from 'react';
import { Outlet } from 'react-router-dom';
import BottomNavBar from './BottomNavBar';

export default function FarmerLayout() {
  return (
    <div style={{ paddingBottom: 70, minHeight: '100vh', background: '#f5f7fa' }}>
      {/* Celah Pemompa Halaman Anak (Outlet Router) */}
      <Outlet />
      
      {/* Jangkar Navigasi Bawah */}
      <BottomNavBar />
    </div>
  );
}
