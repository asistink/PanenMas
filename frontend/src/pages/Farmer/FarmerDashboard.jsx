import React, { useState, useEffect } from 'react';
import AgriClient from '../../services/api/AgriClient';

export default function FarmerDashboard() {
  const [plots, setPlots] = useState([]);
  const [predictions, setPredictions] = useState({});
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ plotName: '', hectares: '' });

  const fetchPlots = async () => {
    try {
      setLoading(true);
      const res = await AgriClient.get('/land_plots');
      const fetchedPlots = res.data.data;
      setPlots(fetchedPlots);

      // Sinkronisasi data offline ke server
      let offlineLogs = JSON.parse(localStorage.getItem('panenmas_offline_logs') || '[]');
      if (offlineLogs.length > 0 && fetchedPlots.length > 0) {
         let remainingLogs = [];
         let needRewrite = false;
         for (const log of offlineLogs) {
             const plot = fetchedPlots.find(p => p.id === log.landPlotId);
             if (plot) {
                 if (plot.approvalStatus === 'APPROVED') {
                     try {
                        const { offlineId, ...apiPayload } = log;
                        await AgriClient.post('/farm_logs', apiPayload);
                        needRewrite = true; 
                     } catch(err) { remainingLogs.push(log); }
                 } else if (plot.approvalStatus === 'REJECTED' || plot.approvalStatus === 'DELETE_PENDING') {
                     needRewrite = true; 
                 } else {
                     remainingLogs.push(log); 
                 }
             } else { remainingLogs.push(log); }
         }
         if (needRewrite) localStorage.setItem('panenmas_offline_logs', JSON.stringify(remainingLogs));
      }

      // Ambil prediksi AI untuk setiap lahan yang sudah disetujui
      const prefetch = {};
      for (const p of fetchedPlots) {
         if (p.approvalStatus === 'APPROVED') {
            try {
               const pRes = await AgriClient.get(`/land_plots/${p.id}/prediction`);
               prefetch[p.id] = pRes.data.data;
            } catch(e) {
               prefetch[p.id] = { error: e.response?.data?.message || 'Butuh minimal 1 catatan harian untuk prediksi.' };
            }
         }
      }
      setPredictions(prefetch);

    } catch(err) { console.error(err); } 
    finally { setLoading(false); }
  };

  useEffect(() => { fetchPlots(); }, []);

  const handleRegisterPlot = async (e) => {
    e.preventDefault();
    try {
      await AgriClient.post('/land_plots', form);
      setForm({ plotName: '', hectares: '' });
      fetchPlots();
      alert('Lahan berhasil didaftarkan! Menunggu persetujuan Kepala Desa.');
    } catch(err) { alert('Gagal mendaftarkan lahan. Coba lagi.'); }
  };

  const requestDelete = async (id) => {
    try {
      await AgriClient.patch(`/land_plots/${id}/request_delete`);
      fetchPlots();
      alert('Permintaan hapus lahan sudah dikirim ke Kepala Desa.');
    } catch(err) { alert('Gagal mengirim permintaan. Periksa koneksi Anda.'); }
  }

  const handleLogout = () => { localStorage.clear(); window.location.href = '/login'; };

  // Terjemahkan status ke bahasa yang mudah dipahami
  const statusLabel = (status) => {
    const map = { 'APPROVED': 'Disetujui', 'PENDING': 'Menunggu', 'REJECTED': 'Ditolak', 'DELETE_PENDING': 'Proses Hapus' };
    return map[status] || status;
  };

  return (
    <div className="pwa-mobile-canvas" style={{ padding: 0 }}>
      {/* HEADER */}
      <div style={{ background: 'linear-gradient(135deg, #1b5e20 0%, #388e3c 100%)', padding: '40px 25px 30px', color: '#fff', borderBottomLeftRadius: 30, borderBottomRightRadius: 30, boxShadow: '0 4px 15px rgba(27,94,32,0.3)' }}>
         <h1 style={{ margin: 0, fontSize: '1.75rem', fontWeight: 900, letterSpacing: '0.5px' }}>Beranda Petani 🌾</h1>
         <p style={{ margin: '8px 0 0 0', opacity: 0.9, fontSize: '1rem', lineHeight: 1.4 }}>Kelola lahan, catat kondisi sawah, dan lihat prediksi hasil panen.</p>
      </div>
      
      <div style={{ padding: '25px 20px 40px' }}>
        {/* FORM DAFTAR LAHAN */}
        <div style={{ background: '#fff', padding: 25, borderRadius: 20, boxShadow: '0 8px 30px rgba(0,0,0,0.06)', marginBottom: 30, border: '1px solid #f0f0f0' }}>
          <h3 style={{ margin: '0 0 10px 0', color: '#2e7d32', fontSize: '1.15rem' }}>[+] Daftarkan Lahan Baru</h3>
          <p style={{ fontSize: '0.88rem', color: '#607d8b', marginBottom: 18, lineHeight: 1.5 }}>Daftarkan sawah Anda agar bisa mulai mencatat kondisi tanaman dan mendapatkan prediksi panen.</p>
          <form onSubmit={handleRegisterPlot}>
            <input required type="text" value={form.plotName} onChange={e => setForm({...form, plotName: e.target.value})} placeholder="Nama Sawah (Mis: Sawah Belakang Rumah)" style={{ width: '100%', padding: 14, marginBottom: 12, borderRadius: 10, border: '1.5px solid #e0e0e0', boxSizing: 'border-box', background: '#fafafa' }} />
            <input required type="number" step="0.01" value={form.hectares} onChange={e => setForm({...form, hectares: e.target.value})} placeholder="Luas (Hektar)" style={{ width: '100%', padding: 14, marginBottom: 20, borderRadius: 10, border: '1.5px solid #e0e0e0', boxSizing: 'border-box', background: '#fafafa' }} />
            <button type="submit" style={{ width: '100%', padding: '16px 0', background: '#f57c00', color: '#fff', border: 'none', borderRadius: 10, fontWeight: 800, fontSize: '1rem', boxShadow: '0 4px 12px rgba(245,124,0,0.25)' }}>Kirim Pendaftaran &rarr;</button>
          </form>
        </div>

        {/* DAFTAR LAHAN & PREDIKSI AI */}
        <h3 style={{ margin: '0 0 15px 5px', color: '#455a64', fontSize: '1.15rem' }}>Daftar Lahan Saya</h3>
        {loading ? <p style={{ color: '#90a4ae', textAlign: 'center', padding: 20, fontWeight: 600 }}>📡 Memuat data...</p> : plots.length === 0 ? <p style={{ color: '#90a4ae', textAlign: 'center', padding: 20, border: '2px dashed #cfd8dc', borderRadius: 12 }}>Belum ada lahan. Daftarkan di atas.</p> : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {plots.map(p => (
              <div key={p.id} style={{ background: '#fff', padding: 18, borderRadius: 16, borderLeft: `6px solid ${p.approvalStatus === 'APPROVED' ? '#4caf50' : p.approvalStatus === 'PENDING' ? '#ffb300' : p.approvalStatus === 'DELETE_PENDING' ? '#607d8b' : '#d32f2f'}`, boxShadow: '0 4px 15px rgba(0,0,0,0.03)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div style={{ fontWeight: 800, color: '#37474f', fontSize: '1.1rem' }}>{p.plotName}</div>
                  {p.approvalStatus === 'APPROVED' && (
                     <button onClick={() => requestDelete(p.id)} style={{ background: '#ffebee', color: '#c62828', border: 'none', padding: '6px 12px', borderRadius: 6, fontWeight: 700, fontSize: '0.75rem', cursor: 'pointer' }}>🗑️ Minta Hapus</button>
                  )}
                </div>
                
                <div style={{ fontSize: '0.9rem', color: '#546e7a', marginTop: 6, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span>Luas: <b>{p.hectares} Ha</b></span>
                  <span style={{ fontSize: '0.75rem', padding: '6px 12px', borderRadius: 30, background: p.approvalStatus === 'APPROVED' ? '#e8f5e9' : p.approvalStatus === 'PENDING' ? '#fff8e1' : '#eceff1', color: p.approvalStatus === 'APPROVED' ? '#2e7d32' : p.approvalStatus === 'PENDING' ? '#f57f17' : '#546e7a', fontWeight: 800 }}>{statusLabel(p.approvalStatus)}</span>
                </div>

                {/* PREDIKSI AI */}
                {p.approvalStatus === 'APPROVED' && predictions[p.id] && (
                  <div style={{ marginTop: 15, background: 'linear-gradient(135deg, #f3e5f5 0%, #e1bee7 100%)', borderRadius: 10, padding: 15, border: '1px solid #ce93d8', position: 'relative', overflow: 'hidden' }}>
                    <div style={{ position: 'absolute', right: -20, bottom: -20, opacity: 0.1, fontSize: '5rem' }}>🤖</div>
                    <div style={{ fontSize: '0.8rem', color: '#6a1b9a', fontWeight: 900, marginBottom: 5 }}>🤖 Prediksi Hasil Panen</div>
                    {predictions[p.id].error ? (
                       <span style={{ fontSize: '0.85rem', color: '#8e24aa' }}>{predictions[p.id].error}</span>
                    ) : (
                       <div>
                         <div style={{ fontSize: '1.25rem', fontWeight: 900, color: '#4a148c' }}>{predictions[p.id].predictedYieldTonnes} TON <span style={{fontSize:'0.8rem', fontWeight:'normal'}}>/ Perkiraan Gabah</span></div>
                         <div style={{ fontSize: '0.85rem', color: '#6a1b9a', marginTop: 3 }}><b>Perkiraan Panen:</b> <span style={{fontWeight:800}}>{new Date(predictions[p.id].predictedHarvestDate).toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' })}</span></div>
                       </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
        
        <button onClick={handleLogout} style={{ width: '100%', padding: 15, background: 'transparent', color: '#d32f2f', border: '2px solid #ffcdd2', borderRadius: 12, fontWeight: 800, marginTop: 40, cursor: 'pointer' }}>Keluar Akun</button>
      </div>
    </div>
  );
}
