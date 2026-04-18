import React, { useEffect, useState } from 'react';
import AgriClient from '../../services/api/AgriClient';

export default function AdminDashboard() {
  const [allUsers, setAllUsers] = useState([]);
  const [pendingUsers, setPendingUsers] = useState([]);
  const [pendingPlots, setPendingPlots] = useState([]);
  const [deletePlots, setDeletePlots] = useState([]);
  const [loading, setLoading] = useState(true);

  // Ambil semua data dashboard
  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [allUsrRes, usersRes, plotsRes] = await Promise.all([
        AgriClient.get('/land_plots/users/all'),
        AgriClient.get('/land_plots/users/pending'),
        AgriClient.get('/land_plots') 
      ]);
      setAllUsers(allUsrRes.data.data.filter(u => u.role !== 'ADMIN'));
      setPendingUsers(usersRes.data.data);
      setPendingPlots(plotsRes.data.data.filter(p => p.approvalStatus === 'PENDING'));
      setDeletePlots(plotsRes.data.data.filter(p => p.approvalStatus === 'DELETE_PENDING'));
    } catch(err) {
      console.error(err);
    } finally { setLoading(false); }
  };

  useEffect(() => { fetchDashboardData(); }, []);

  const handleLogout = () => { localStorage.clear(); window.location.href = '/login'; };
  const downloadCsv = async () => {
    try {
      const res = await AgriClient.get('/export/csv', { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a'); link.href = url; link.setAttribute('download', `Data_Panenmas_${Date.now()}.csv`);
      document.body.appendChild(link); link.click();
    } catch(err) { alert("Belum ada data untuk diunduh."); }
  };

  const approveUser = async (id) => { await AgriClient.patch(`/land_plots/users/${id}/status`, { approvalStatus: 'APPROVED' }); fetchDashboardData(); };
  const rejectUser = async (id) => { await AgriClient.patch(`/land_plots/users/${id}/status`, { approvalStatus: 'REJECTED' }); fetchDashboardData(); };

  const approvePlot = async (id) => { await AgriClient.patch(`/land_plots/${id}/status`, { approvalStatus: 'APPROVED' }); fetchDashboardData(); };
  const rejectPlot = async (id) => { await AgriClient.patch(`/land_plots/${id}/status`, { approvalStatus: 'REJECTED' }); fetchDashboardData(); };

  const confirmDelete = async (id) => { await AgriClient.patch(`/land_plots/${id}/status`, { approvalStatus: 'DELETED_MURNI' }); fetchDashboardData(); };
  const cancelDelete = async (id) => { await AgriClient.patch(`/land_plots/${id}/status`, { approvalStatus: 'APPROVED' }); fetchDashboardData(); };

  const deleteUser = async (id) => {
    if(!window.confirm('Yakin ingin menghapus akun ini? Semua data lahan dan catatan panen pengguna ini akan ikut terhapus.')) return;
    try {
      await AgriClient.delete(`/land_plots/users/${id}`);
      fetchDashboardData();
    } catch(err) { alert('Gagal menghapus akun. Coba lagi.'); }
  };

  return (
    <div style={{ minHeight: '100vh', background: '#f5f7fa', padding: '40px 20px', fontFamily: '"Inter", sans-serif' }}>
      <div style={{ maxWidth: 1200, margin: '0 auto' }}>
        
        {/* Header */}
        <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#ffffff', padding: '25px 35px', borderRadius: 16, boxShadow: '0 4px 20px rgba(0,0,0,0.06)' }}>
          <div>
            <h1 style={{ margin: 0, color: '#1b5e20', fontSize: '1.75rem', fontWeight: 900 }}>📍 Dashboard Kepala Desa</h1>
            <p style={{ margin: '8px 0 0 0', color: '#607d8b', fontSize: '0.95rem' }}>Kelola persetujuan lahan, data warga, dan permintaan penghapusan.</p>
          </div>
          <div style={{ display: 'flex', gap: 15 }}>
            <button onClick={downloadCsv} style={{ background: '#0288d1', color: '#fff', border: 'none', padding: '14px 24px', borderRadius: 8, cursor: 'pointer', fontWeight: 800, boxShadow: '0 4px 14px rgba(2,136,209,0.2)' }}>📥 Unduh Data (.csv)</button>
            <button onClick={handleLogout} style={{ background: '#fafafa', color: '#d32f2f', border: '2px solid #ffcdd2', padding: '14px 24px', borderRadius: 8, cursor: 'pointer', fontWeight: 800 }}>Keluar</button>
          </div>
        </header>

        <main style={{ marginTop: 35, display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 30 }}>
          
          {/* TABEL 1: PERMINTAAN HAPUS LAHAN */}
          <section style={{ background: '#ffffff', borderRadius: 16, padding: '30px 35px', border: '2px solid #ffcdd2', boxShadow: '0 8px 30px rgba(229,57,53,0.1)' }}>
            <h2 style={{ color: '#c62828', marginTop: 0, borderBottom: '2px solid #ffebee', paddingBottom: 15, fontSize: '1.35rem' }}>🔥 Permintaan Hapus Lahan</h2>
            <p style={{fontSize: '0.85rem', color: '#e53935'}}>Daftar petani yang meminta lahannya dihapus dari sistem. Semua catatan panen di lahan ini juga akan terhapus.</p>
            {loading ? <p style={{color:'#90a4ae', fontWeight:600}}>Memuat...</p> : deletePlots.length === 0 ? (
              <div style={{ background: '#fafafa', padding: 25, borderRadius: 12, textAlign: 'center', color: '#78909c', border: '1px dashed #cfd8dc' }}>Tidak ada permintaan hapus lahan saat ini.</div>
            ) : (
              <div style={{ overflowX: 'auto', marginTop: 15 }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ background: '#ffebee', color: '#b71c1c' }}>
                      <th style={{ padding: '18px 20px', textAlign: 'left', borderRadius: '10px 0 0 10px' }}>Nama Lahan</th>
                      <th style={{ padding: '18px 20px', textAlign: 'left' }}>Luas (Ha)</th>
                      <th style={{ padding: '18px 20px', textAlign: 'left' }}>Pemilik</th>
                      <th style={{ padding: '18px 20px', textAlign: 'center', borderRadius: '0 10px 10px 0' }}>Tindakan</th>
                    </tr>
                  </thead>
                  <tbody>
                    {deletePlots.map(p => (
                      <tr key={p.id} style={{ borderBottom: '1px solid #f9fbe7' }}>
                        <td style={{ padding: '20px', fontWeight: 900, color: '#37474f' }}>{p.plotName}</td>
                        <td style={{ padding: '20px', color: '#546e7a', fontWeight: 600 }}>{p.hectares} Ha</td>
                        <td style={{ padding: '20px', color: '#455a64' }}>{p.user?.phoneNumber || '-'}</td>
                        <td style={{ padding: '20px', textAlign: 'center', display: 'flex', justifyContent: 'center', gap: 12 }}>
                          <button onClick={() => confirmDelete(p.id)} style={{ background: '#d32f2f', color: '#fff', border: 'none', padding: '10px 20px', borderRadius: 8, cursor: 'pointer', fontWeight: 800 }}>✅ Setuju Hapus</button>
                          <button onClick={() => cancelDelete(p.id)} style={{ background: '#e8f5e9', color: '#2e7d32', border: 'none', padding: '10px 20px', borderRadius: 8, cursor: 'pointer', fontWeight: 800 }}>❌ Tolak</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* TABEL 2: DAFTAR SEMUA WARGA */}
          <section style={{ background: '#ffffff', borderRadius: 16, padding: '30px 35px', boxShadow: '0 2px 18px rgba(0,0,0,0.06)' }}>
            <h2 style={{ color: '#1565c0', marginTop: 0, borderBottom: '2px solid #e3f2fd', paddingBottom: 15, fontSize: '1.35rem' }}>🗃️ Daftar Warga Terdaftar</h2>
            <p style={{fontSize: '0.85rem', color: '#546e7a'}}>Daftar seluruh petani dan pengepul yang terdaftar di sistem Panenmas.</p>
            {loading ? <p style={{color:'#90a4ae', fontWeight:600}}>Memuat...</p> : allUsers.length === 0 ? (
              <div style={{ background: '#f8f9fa', padding: 25, borderRadius: 12, textAlign: 'center', color: '#78909c', border: '2px dashed #cfd8dc' }}>Belum ada warga terdaftar.</div>
            ) : (
              <div style={{ overflowX: 'auto', marginTop: 15 }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ background: '#e3f2fd', color: '#0d47a1' }}>
                      <th style={{ padding: '18px 20px', textAlign: 'left', borderRadius: '10px 0 0 10px' }}>Nama / Alamat</th>
                      <th style={{ padding: '18px 20px', textAlign: 'left' }}>No. HP</th>
                      <th style={{ padding: '18px 20px', textAlign: 'left' }}>Peran & Status</th>
                      <th style={{ padding: '18px 20px', textAlign: 'center', borderRadius: '0 10px 10px 0' }}>Tindakan</th>
                    </tr>
                  </thead>
                  <tbody>
                    {allUsers.map(u => (
                      <tr key={u.id} style={{ borderBottom: '1px solid #f4f5f7' }}>
                        <td style={{ padding: '20px' }}>
                          <span style={{ display: 'block', fontWeight: 900, color: '#37474f' }}>{u.fullName || 'Belum diisi'}</span>
                          <span style={{ fontSize: '0.8rem', color: '#90a4ae', display: 'block' }}>{u.address || 'Alamat belum diisi'}</span>
                        </td>
                        <td style={{ padding: '20px' }}>
                           <span style={{ fontWeight: 800, color: '#455a64' }}>{u.phoneNumber}</span>
                        </td>
                        <td style={{ padding: '20px' }}>
                          <span style={{ background: u.approvalStatus === 'APPROVED' ? '#e8f5e9' : u.approvalStatus === 'PENDING' ? '#fff8e1' : '#ffebee', color: u.approvalStatus === 'APPROVED' ? '#2e7d32' : u.approvalStatus === 'PENDING' ? '#f57f17' : '#c62828', padding: '6px 14px', borderRadius: 30, fontSize: '0.8rem', fontWeight: 800 }}>{u.role === 'FARMER' ? 'Petani' : 'Pengepul'} ({u.approvalStatus === 'APPROVED' ? 'Aktif' : u.approvalStatus === 'PENDING' ? 'Menunggu' : 'Ditolak'})</span>
                        </td>
                        <td style={{ padding: '20px', textAlign: 'center' }}>
                          <button onClick={() => deleteUser(u.id)} style={{ background: '#ffebee', border: '1px solid #ffcdd2', color: '#d32f2f', padding: '10px 16px', borderRadius: 8, cursor: 'pointer', fontWeight: 800 }}>🗑️ Hapus Akun</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* TABEL 3: PENDAFTARAN PENGEPUL BARU */}
          <section style={{ background: '#ffffff', borderRadius: 16, padding: '30px 35px', boxShadow: '0 2px 18px rgba(0,0,0,0.04)' }}>
            <h2 style={{ color: '#2e7d32', marginTop: 0, borderBottom: '2px solid #e8f5e9', paddingBottom: 15, fontSize: '1.35rem' }}>🎫 Persetujuan Akun Pengepul</h2>
            {loading ? <p style={{color:'#90a4ae', fontWeight:600}}>Memuat...</p> : pendingUsers.length === 0 ? (
              <div style={{ background: '#f8f9fa', padding: 25, borderRadius: 12, textAlign: 'center', color: '#78909c', border: '2px dashed #cfd8dc' }}>✅ Tidak ada pengepul yang menunggu persetujuan.</div>
            ) : (
              <div style={{ overflowX: 'auto', marginTop: 15 }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ background: '#e8f5e9', color: '#1b5e20' }}>
                      <th style={{ padding: '18px 20px', textAlign: 'left', borderRadius: '10px 0 0 10px' }}>No. HP</th>
                      <th style={{ padding: '18px 20px', textAlign: 'left' }}>Peran</th>
                      <th style={{ padding: '18px 20px', textAlign: 'center', borderRadius: '0 10px 10px 0' }}>Tindakan</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pendingUsers.map(u => (
                      <tr key={u.id} style={{ borderBottom: '1px solid #f4f5f7' }}>
                        <td style={{ padding: '20px', fontWeight: 700, color: '#37474f' }}>{u.phoneNumber}</td>
                        <td style={{ padding: '20px' }}><span style={{ background: '#fff8e1', color: '#f57f17', padding: '6px 14px', borderRadius: 30, fontSize: '0.8rem', fontWeight: 800 }}>{u.role === 'FARMER' ? 'Petani' : 'Pengepul'}</span></td>
                        <td style={{ padding: '20px', textAlign: 'center', display: 'flex', justifyContent: 'center', gap: 12 }}>
                          <button onClick={() => approveUser(u.id)} style={{ background: '#4caf50', color: '#fff', border: 'none', padding: '10px 20px', borderRadius: 8, cursor: 'pointer', fontWeight: 800 }}>✅ Setujui</button>
                          <button onClick={() => rejectUser(u.id)} style={{ background: '#ffebee', color: '#c62828', border: 'none', padding: '10px 20px', borderRadius: 8, cursor: 'pointer', fontWeight: 800 }}>❌ Tolak</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* TABEL 4: PERSETUJUAN LAHAN BARU */}
          <section style={{ background: '#ffffff', borderRadius: 16, padding: '30px 35px', boxShadow: '0 2px 18px rgba(0,0,0,0.04)' }}>
            <h2 style={{ color: '#e65100', marginTop: 0, borderBottom: '2px solid #fff3e0', paddingBottom: 15, fontSize: '1.35rem' }}>📜 Persetujuan Pendaftaran Lahan</h2>
            {loading ? <p style={{color:'#90a4ae', fontWeight:600}}>Memuat...</p> : pendingPlots.length === 0 ? (
              <div style={{ background: '#f8f9fa', padding: 25, borderRadius: 12, textAlign: 'center', color: '#78909c', border: '2px dashed #cfd8dc' }}>✅ Semua lahan sudah diproses.</div>
            ) : (
              <div style={{ overflowX: 'auto', marginTop: 15 }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ background: '#fff3e0', color: '#e65100' }}>
                      <th style={{ padding: '18px 20px', textAlign: 'left', borderRadius: '10px 0 0 10px' }}>Nama Lahan</th>
                      <th style={{ padding: '18px 20px', textAlign: 'left' }}>Luas (Ha)</th>
                      <th style={{ padding: '18px 20px', textAlign: 'left' }}>Pendaftar</th>
                      <th style={{ padding: '18px 20px', textAlign: 'center', borderRadius: '0 10px 10px 0' }}>Tindakan</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pendingPlots.map(p => (
                      <tr key={p.id} style={{ borderBottom: '1px solid #f4f5f7' }}>
                        <td style={{ padding: '20px', fontWeight: 700, color: '#37474f' }}>{p.plotName}</td>
                        <td style={{ padding: '20px', color: '#546e7a', fontWeight: 600 }}>{p.hectares} Ha</td>
                        <td style={{ padding: '20px', color: '#455a64' }}>{p.user?.phoneNumber || '-'}</td>
                        <td style={{ padding: '20px', textAlign: 'center', display: 'flex', justifyContent: 'center', gap: 12 }}>
                          <button onClick={() => approvePlot(p.id)} style={{ background: '#f57c00', color: '#fff', border: 'none', padding: '10px 20px', borderRadius: 8, cursor: 'pointer', fontWeight: 800 }}>✅ Setujui</button>
                          <button onClick={() => rejectPlot(p.id)} style={{ background: '#ffebee', color: '#c62828', border: 'none', padding: '10px 20px', borderRadius: 8, cursor: 'pointer', fontWeight: 800 }}>❌ Tolak</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

        </main>
      </div>
    </div>
  );
}
