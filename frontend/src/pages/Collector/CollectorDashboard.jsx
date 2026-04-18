import React from 'react';
import AgriClient from '../../services/api/AgriClient';

export default function CollectorDashboard() {
  const handleLogout = () => { localStorage.clear(); window.location.href = '/login'; };
  
  const downloadCsv = async () => {
    try {
      const res = await AgriClient.get('/export/csv', { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a'); 
      link.href = url; 
      link.setAttribute('download', `Dataset_Prediksi_AIPengepul_${new Date().getTime()}.csv`);
      document.body.appendChild(link); 
      link.click();
    } catch(err) { alert('Gagal memuntahkan CSV: Kekurangan data mentah atau izin Pengepul PENDING.'); }
  };

  return (
    <div className="pwa-mobile-canvas">
      <div className="village-header" style={{ background: '#1565c0', borderBottomColor: '#0d47a1' }}>
         <h1 style={{ fontSize: '1.2rem' }}>📊 Dasbor Pengepul Keliling</h1>
         <span className="signal-status-online" style={{ background: '#1976d2' }}>Eksekutif</span>
      </div>
      <div className="form-workspace">
        <h3 style={{ color: '#424242', margin: 0 }}>Terminal Ekstraksi Komoditas Hibrida</h3>
        <p style={{ color: '#555', fontSize: '0.95rem', lineHeight: '1.6', marginTop: 15 }}>
          Kasta Pengepul memberikan Anda akses ke kerangkeng data seluruh desa di bawah izin teritori Kantor Kades. Gunakan dataset CSV ini untuk melatih **AI Prediktor Kualitas Padi** Anda.
        </p>
        
        <button onClick={downloadCsv} className="btn-giant-green" style={{ background: '#fbc02d', color: '#333', marginTop: 25, boxShadow: '0 4px 6px rgba(251, 192, 45, 0.3)' }}>
          📥 Ekstrak Riwayat Seluruh Desa (Format Murni CSV)
        </button>
        
        <button onClick={handleLogout} style={{ width: '100%', background: '#fafafa', color: '#c62828', border: '2px solid #ffcdd2', padding: 15, borderRadius: 8, fontWeight: 'bold', marginTop: 40, cursor: 'pointer' }}>
          Melarikan Diri dari Sesi Rahasia (Keluar)
        </button>
      </div>
    </div>
  );
}
