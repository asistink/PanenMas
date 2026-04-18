import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

export default function BottomNavBar() {
  const navigate = useNavigate();
  const location = useLocation();

  const getStyle = (path) => {
    // Exact match for log/history, but base '/farmer' match requires exactness to not highlight everything
    const isActive = location.pathname === path;
    return {
      flex: 1, 
      textAlign: 'center', 
      padding: '12px 0', 
      cursor: 'pointer',
      color: isActive ? '#2e7d32' : '#9e9e9e',
      borderTop: isActive ? '3px solid #2e7d32' : '3px solid transparent',
      fontWeight: isActive ? 'bold' : 'normal',
      transition: 'all 0.2s',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center'
    };
  };

  return (
    <div style={{ 
      position: 'fixed', bottom: 0, left: 0, right: 0, 
      background: 'rgba(255,255,255,0.95)', 
      backdropFilter: 'blur(10px)', 
      display: 'flex', 
      boxShadow: '0 -2px 15px rgba(0,0,0,0.08)', 
      zIndex: 1000 
    }}>
       <div style={getStyle('/farmer')} onClick={() => navigate('/farmer')}>
          <div style={{ fontSize: '1.4rem' }}>🏠</div>
          <div style={{ fontSize: '0.75rem', marginTop: 4 }}>Beranda</div>
       </div>
       <div style={getStyle('/farmer/log')} onClick={() => navigate('/farmer/log')}>
          <div style={{ fontSize: '1.4rem' }}>📝</div>
          <div style={{ fontSize: '0.75rem', marginTop: 4 }}>Catat Harian</div>
       </div>
       <div style={getStyle('/farmer/history')} onClick={() => navigate('/farmer/history')}>
          <div style={{ fontSize: '1.4rem' }}>🕰️</div>
          <div style={{ fontSize: '0.75rem', marginTop: 4 }}>Riwayat</div>
       </div>
       <div style={getStyle('/farmer/profile')} onClick={() => navigate('/farmer/profile')}>
          <div style={{ fontSize: '1.4rem' }}>👤</div>
          <div style={{ fontSize: '0.75rem', marginTop: 4 }}>Profil</div>
       </div>
    </div>
  );
}
