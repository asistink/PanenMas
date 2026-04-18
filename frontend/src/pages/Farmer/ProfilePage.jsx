import React, { useEffect, useState } from 'react';
import AgriClient from '../../services/api/AgriClient';

export default function ProfilePage() {
  const [profile, setProfile] = useState({ fullName: '', address: '', profilePicture: '' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    AgriClient.get('/auth/profile')
      .then(res => setProfile({
        fullName: res.data.data.fullName || '',
        address: res.data.data.address || '',
        profilePicture: res.data.data.profilePicture || ''
      }))
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 2000000) { alert('Ukuran foto maksimal 2MB.'); return; }
      const reader = new FileReader();
      reader.onloadend = () => setProfile({ ...profile, profilePicture: reader.result });
      reader.readAsDataURL(file);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await AgriClient.put('/auth/profile', profile);
      alert('Profil berhasil disimpan!');
    } catch(err) {
      alert('Gagal menyimpan. Periksa koneksi internet Anda.');
    } finally { setSaving(false); }
  };

  return (
    <div className="pwa-mobile-canvas" style={{ padding: 0 }}>
      {/* HEADER */}
      <div style={{ background: 'linear-gradient(135deg, #1b5e20 0%, #388e3c 100%)', padding: '40px 25px 50px', color: '#fff', borderBottomLeftRadius: 30, borderBottomRightRadius: 30, boxShadow: '0 4px 15px rgba(27,94,32,0.3)' }}>
         <h1 style={{ margin: 0, fontSize: '1.75rem', fontWeight: 900 }}>Profil Saya 👤</h1>
         <p style={{ margin: '8px 0 0 0', opacity: 0.9 }}>Lengkapi data diri Anda untuk keperluan administrasi desa.</p>
      </div>
      
      <div style={{ padding: '0 20px 40px', marginTop: -35, position: 'relative', zIndex: 10 }}>
         
         <div style={{ background: '#fff', borderRadius: 20, padding: 30, boxShadow: '0 8px 30px rgba(0,0,0,0.08)' }}>
            
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: 30 }}>
              <label style={{ cursor: 'pointer', position: 'relative' }}>
                 <input type="file" accept="image/*" onChange={handleImageUpload} style={{ display: 'none' }} />
                 <div style={{ width: 120, height: 120, borderRadius: '50%', background: '#e8f5e9', border: '4px solid #fff', boxShadow: '0 4px 15px rgba(0,0,0,0.1)', overflow: 'hidden', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                    {profile.profilePicture ? (
                       <img src={profile.profilePicture} alt="Foto Profil" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    ) : (
                       <span style={{ fontSize: '3rem' }}>📷</span>
                    )}
                 </div>
                 <div style={{ background: '#4caf50', color: '#fff', fontSize: '0.7rem', padding: '4px 10px', borderRadius: 20, position: 'absolute', bottom: -10, left: '50%', transform: 'translateX(-50%)', fontWeight: 'bold' }}>GANTI FOTO</div>
              </label>
            </div>

            <form onSubmit={handleSave}>
               <label style={{ display: 'block', color: '#455a64', fontWeight: 'bold', marginBottom: 8 }}>📜 Nama Lengkap (sesuai KTP)</label>
               <input type="text" value={profile.fullName} onChange={e => setProfile({...profile, fullName: e.target.value})} placeholder="Contoh: Budi Sudarsono" style={{ width: '100%', padding: 15, borderRadius: 10, background: '#f5f7fa', border: '1.5px solid #eceff1', marginBottom: 20, boxSizing: 'border-box' }} />
               
               <label style={{ display: 'block', color: '#455a64', fontWeight: 'bold', marginBottom: 8 }}>🏡 Alamat Lengkap</label>
               <textarea rows="3" value={profile.address} onChange={e => setProfile({...profile, address: e.target.value})} placeholder="RT/RW, Dusun, Desa, Kecamatan, Kabupaten..." style={{ width: '100%', padding: 15, borderRadius: 10, background: '#f5f7fa', border: '1.5px solid #eceff1', marginBottom: 25, boxSizing: 'border-box', fontFamily: 'inherit' }} />

               <button type="submit" disabled={saving} style={{ width: '100%', background: '#ff8f00', color: '#fff', padding: 16, borderRadius: 12, border: 'none', fontWeight: 900, fontSize: '1.05rem', boxShadow: '0 4px 15px rgba(255,143,0,0.3)', cursor: 'pointer' }}>
                  {saving ? '⏳ Menyimpan...' : 'Simpan Profil'}
               </button>
            </form>

         </div>
      </div>
    </div>
  );
}
