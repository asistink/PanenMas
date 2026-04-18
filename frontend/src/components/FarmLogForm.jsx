import React, { useState, useEffect } from 'react';
import AgriClient from '../services/api/AgriClient';

export default function FarmLogForm({ onSubmitSuccess }) {
  const [formData, setFormData] = useState({
     landPlotId: '', cropHeightCm: '', leafColor: 'Hijau Segar', 
     rainfallIntensity: 'Ringan', soilMoistureLevel: 'Lembab', logDate: '' 
  });
  const [plots, setPlots] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    AgriClient.get('/land_plots').then(res => {
      setPlots(res.data.data);
      if (res.data.data.length > 0) {
        setFormData(prev => ({ ...prev, landPlotId: res.data.data[0].id }));
      }
    }).finally(() => setLoading(false));
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.landPlotId) { alert('Anda belum punya lahan. Daftarkan dulu di Beranda.'); return; }
    
    // Cek status lahan untuk menentukan simpan online atau offline
    const selectedPlot = plots.find(p => p.id === formData.landPlotId);
    
    const payload = {
      ...formData,
      cropHeightCm: parseFloat(formData.cropHeightCm),
      plotStatus: selectedPlot?.approvalStatus
    };
    if (!payload.logDate) delete payload.logDate;
    
    onSubmitSuccess(payload);
  };

  if (loading) return <div style={{ padding: 20, textAlign: 'center' }}>Memuat daftar lahan...</div>;

  return (
    <form className="flex-stack" onSubmit={handleSubmit} style={{ background: '#fff', padding: 25, borderRadius: 16, boxShadow: '0 4px 15px rgba(0,0,0,0.05)' }}>
      <label style={{ color: '#455a64', fontWeight: 'bold' }}>📍 Pilih Lahan</label>
      <select required value={formData.landPlotId} onChange={e => setFormData({...formData, landPlotId: e.target.value})} style={{ padding: 14, borderRadius: 10, background: '#f5f7fa', border: '1.5px solid #eceff1', marginBottom: 20 }}>
         {plots.length === 0 ? <option value="">Belum ada lahan</option> : plots.map(p => (
           <option key={p.id} value={p.id}>{p.plotName} - ({p.approvalStatus === 'APPROVED' ? 'Disetujui' : p.approvalStatus === 'PENDING' ? 'Menunggu' : p.approvalStatus})</option>
         ))}
      </select>
      
      <label style={{ color: '#455a64', fontWeight: 'bold' }}>📏 Tinggi Tanaman (cm)</label>
      <input type="number" step="0.1" required value={formData.cropHeightCm} onChange={e => setFormData({...formData, cropHeightCm: e.target.value})} style={{ padding: 14, borderRadius: 10, background: '#f5f7fa', border: '1.5px solid #eceff1', marginBottom: 20 }} placeholder="Contoh: 85" />

      <label style={{ color: '#455a64', fontWeight: 'bold' }}>🍃 Warna Daun</label>
      <select value={formData.leafColor} onChange={e => setFormData({...formData, leafColor: e.target.value})} style={{ padding: 14, borderRadius: 10, background: '#f5f7fa', border: '1.5px solid #eceff1', marginBottom: 20 }}>
        <option value="Hijau Segar">Hijau Segar</option>
        <option value="Hijau Kekuningan">Hijau Kekuningan</option>
        <option value="Kuning">Kuning (Matang)</option>
        <option value="Kering">Kering / Layu</option>
      </select>

      <label style={{ color: '#455a64', fontWeight: 'bold' }}>🌦️ Curah Hujan</label>
      <select value={formData.rainfallIntensity} onChange={e => setFormData({...formData, rainfallIntensity: e.target.value})} style={{ padding: 14, borderRadius: 10, background: '#f5f7fa', border: '1.5px solid #eceff1', marginBottom: 20 }}>
        <option value="Ringan">Gerimis / Ringan</option>
        <option value="Sedang">Hujan Sedang</option>
        <option value="Deras">Hujan Deras</option>
        <option value="Badai">Badai</option>
      </select>

      <label style={{ color: '#455a64', fontWeight: 'bold' }}>💧 Kondisi Tanah</label>
      <select value={formData.soilMoistureLevel} onChange={e => setFormData({...formData, soilMoistureLevel: e.target.value})} style={{ padding: 14, borderRadius: 10, background: '#f5f7fa', border: '1.5px solid #eceff1', marginBottom: 15 }}>
        <option value="Kering">Kering / Retak</option>
        <option value="Lembab">Lembab</option>
        <option value="Basah">Tergenang Air</option>
      </select>

      <button type="submit" disabled={plots.length === 0} style={{ background: '#2e7d32', color: '#fff', padding: 16, borderRadius: 10, border: 'none', fontWeight: 800, marginTop: 20, boxShadow: '0 4px 10px rgba(46,125,50,0.3)' }}>Kirim Catatan &rarr;</button>
    </form>
  )
}
