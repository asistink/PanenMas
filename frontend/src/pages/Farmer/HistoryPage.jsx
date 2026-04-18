import React, { useEffect, useState } from 'react';
import AgriClient from '../../services/api/AgriClient';

export default function HistoryPage() {
  const [onlineLogs, setOnlineLogs] = useState([]);
  const [offlineLogs, setOfflineLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await AgriClient.get('/farm_logs/my_history');
        setOnlineLogs(res.data.data);
      } catch(err) { console.error('Gagal memuat riwayat catatan', err); }
      finally { setLoading(false); }
    };
    
    // Ambil data offline dari memori HP
    const local = JSON.parse(localStorage.getItem('panenmas_offline_logs') || '[]');
    setOfflineLogs(local);
    fetchHistory();
  }, []);

  const handleDeleteLog = async (logId) => {
    try {
      await AgriClient.delete(`/farm_logs/${logId}`);
      setOnlineLogs(prev => prev.filter(l => l.id !== logId));
    } catch(err) { alert('Gagal menghapus. Periksa koneksi internet Anda.'); }
  };

  const handleDeleteOfflineLog = (offlineId) => {
    const updated = offlineLogs.filter(l => l.offlineId !== offlineId);
    setOfflineLogs(updated);
    localStorage.setItem('panenmas_offline_logs', JSON.stringify(updated));
  };

  return (
    <div className="pwa-mobile-canvas" style={{ padding: 0 }}>
      <div style={{ background: 'linear-gradient(135deg, #0277bd 0%, #039be5 100%)', padding: '40px 25px 30px', color: '#fff', borderBottomLeftRadius: 30, borderBottomRightRadius: 30, boxShadow: '0 4px 15px rgba(2,119,189,0.3)' }}>
         <h1 style={{ margin: 0, fontSize: '1.75rem', fontWeight: 900 }}>Riwayat Catatan 🕰️</h1>
         <p style={{ margin: '8px 0 0 0', opacity: 0.9 }}>Lihat semua catatan harian sawah yang pernah Anda kirim.</p>
      </div>

      <div style={{ padding: '25px 20px 40px' }}>
        
        {/* Data Offline (Tersimpan di HP) */}
        {offlineLogs.length > 0 && (
          <div style={{ marginBottom: 35 }}>
            <h3 style={{ color: '#e65100', display: 'flex', alignItems: 'center', gap: 8, fontSize: '1.1rem' }}><span>⏳</span> Belum Terkirim (Tersimpan di HP)</h3>
            <p style={{ fontSize: '0.85rem', color: '#757575', marginBottom: 15, lineHeight: 1.4 }}>Data ini masih tersimpan di HP Anda. Setelah lahan disetujui Kepala Desa, data akan otomatis terkirim ke server.</p>
            {offlineLogs.map(log => (
               <div key={log.offlineId} style={{ background: '#fff3e0', border: '1.5px dashed #ffb74d', padding: 18, borderRadius: 16, marginBottom: 12, boxShadow: '0 2px 10px rgba(0,0,0,0.02)' }}>
                 <div style={{ fontWeight: 800, color: '#e65100', fontSize: '1.1rem' }}>Tinggi: {log.cropHeightCm} cm | Hujan: {log.rainfallIntensity}</div>
                 <div style={{ fontSize: '0.9rem', color: '#f57c00', marginTop: 5 }}><b>Warna Daun:</b> {log.leafColor}</div>
                 <div style={{ fontSize: '0.9rem', color: '#f57c00', marginTop: 2 }}><b>Kondisi Tanah:</b> {log.soilMoistureLevel}</div>
                 <button onClick={() => handleDeleteOfflineLog(log.offlineId)} style={{ marginTop: 15, background: '#fff', color: '#e65100', border: '1px solid #ffb74d', padding: '6px 12px', borderRadius: 8, fontSize: '0.75rem', fontWeight: 800, cursor: 'pointer' }}>🗑️ Hapus</button>
               </div>
            ))}
          </div>
        )}

        {/* Data Online (Sudah Terkirim ke Server) */}
        <h3 style={{ color: '#2e7d32', fontSize: '1.1rem', borderBottom: '2px solid #e8f5e9', paddingBottom: 10 }}>☁️ Catatan Tersimpan di Server</h3>
        
        {loading ? (
             <p style={{ color: '#90a4ae', textAlign: 'center', padding: 20 }}>📡 Memuat data...</p>
        ) : onlineLogs.length === 0 ? (
             <div style={{ background: '#f5f7fa', padding: 30, borderRadius: 12, textAlign: 'center', color: '#78909c', border: '2px dashed #cfd8dc' }}>Belum ada catatan. Mulai catat kondisi sawah Anda di menu Catat Harian.</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {onlineLogs.map(log => (
              <div key={log.id} style={{ background: '#fff', borderLeft: '6px solid #4caf50', padding: 18, borderRadius: 16, boxShadow: '0 4px 15px rgba(0,0,0,0.05)' }}>
                 <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                   <div style={{ fontWeight: 800, color: '#1b5e20', fontSize: '1.1rem' }}>{log.landPlot?.plotName || 'Tanpa Nama'}</div>
                   <button onClick={() => handleDeleteLog(log.id)} style={{ background: '#ffebee', color: '#c62828', border: 'none', padding: '6px 14px', borderRadius: 6, fontSize: '0.75rem', fontWeight: 800, cursor: 'pointer' }}>🗑️ Hapus</button>
                 </div>
                 <div style={{ fontSize: '0.95rem', color: '#455a64', marginTop: 8, fontWeight: 500 }}>🌾 Tinggi Tanaman: {log.cropHeightCm} cm</div>
                 <div style={{ fontSize: '0.95rem', color: '#455a64', marginTop: 4, fontWeight: 500 }}>🌧️ Curah Hujan: {log.rainfallIntensity}</div>
                 <div style={{ fontSize: '0.85rem', color: '#90a4ae', marginTop: 10, textAlign: 'right' }}>📅 {new Date(log.logDate).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
