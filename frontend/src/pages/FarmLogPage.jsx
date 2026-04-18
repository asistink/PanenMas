import React, { useState } from 'react';
import FarmLogForm from '../components/FarmLogForm';
import AgriClient from '../services/api/AgriClient';
import { useNavigate } from 'react-router-dom';

export default function FarmLogPage() {
  const [globalNotice, setGlobalNotice] = useState(null);
  const navigate = useNavigate();

  const handlePropagatingLog = async (cleanPayload) => {
    try {
      // Pisahkan status lahan dari data yang akan dikirim
      const { plotStatus, ...apiPayload } = cleanPayload;
      
      if (plotStatus === 'APPROVED') {
        // Kirim langsung ke server
        setGlobalNotice({ type: 'warning-soft', text: 'Mengirim data ke server...' });
        const res = await AgriClient.post('/farm_logs', apiPayload);
        setGlobalNotice({ type: 'success-bold', text: res.data.message || 'Catatan berhasil dikirim!' });
      } else {
        // Simpan di HP dulu karena lahan belum disetujui
        const existingOffline = JSON.parse(localStorage.getItem('panenmas_offline_logs') || '[]');
        existingOffline.push({ ...apiPayload, offlineId: Date.now() });
        localStorage.setItem('panenmas_offline_logs', JSON.stringify(existingOffline));
        
        setGlobalNotice({ type: 'warning-bold', text: 'Lahan belum disetujui. Catatan disimpan di HP Anda dan akan otomatis terkirim setelah lahan disetujui. ⏳' });
      }

      setTimeout(() => setGlobalNotice(null), 3800);
      setTimeout(() => navigate('/farmer/history'), 2500);
    } catch (err) {
      setGlobalNotice({ type: 'error-bold', text: err.response?.data?.message || err.message });
      setTimeout(() => setGlobalNotice(null), 3500);
    }
  };

  return (
    <div className="pwa-mobile-canvas" style={{ padding: 0 }}>
      <header style={{ background: 'linear-gradient(135deg, #2e7d32 0%, #43a047 100%)', padding: '40px 20px 30px', color: '#fff', borderBottomLeftRadius: 30, borderBottomRightRadius: 30, boxShadow: '0 4px 20px rgba(46,125,50,0.3)' }}>
        <h1 style={{ margin: 0, fontSize: '1.75rem', fontWeight: 800 }}>Catat Harian 📝</h1>
        <p style={{ margin: '8px 0 0 0', opacity: 0.9 }}>Catat kondisi tanaman di sawah Anda hari ini.</p>
      </header>
      
      <main style={{ padding: 20, marginTop: -15 }}>
        {globalNotice && (
          <div style={{ background: globalNotice.type.includes('success') ? '#4caf50' : globalNotice.type.includes('error') ? '#f44336' : '#ff9800', color: '#fff', padding: '16px 20px', borderRadius: 12, marginBottom: 25, fontWeight: 'bold', boxShadow: '0 4px 10px rgba(0,0,0,0.1)' }}>
            {globalNotice.text}
          </div>
        )}
        <FarmLogForm onSubmitSuccess={handlePropagatingLog} />
      </main>
    </div>
  );
}
