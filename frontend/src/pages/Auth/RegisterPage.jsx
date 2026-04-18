import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AgriClient from '../../services/api/AgriClient';

export default function RegisterPage() {
  const [form, setForm] = useState({ phoneNumber: '', password: '', role: 'FARMER' });
  const [msg, setMsg] = useState({ type: '', text: '' });
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const response = await AgriClient.post('/auth/register', form);
      setMsg({ type: 'success', text: response.data.message });
      setTimeout(() => navigate('/login'), 2500);
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.message || 'Pendaftaran gagal. Coba lagi nanti.' });
      setIsLoading(false);
    }
  };

  return (
    <div className="pwa-mobile-canvas" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
      <div className="form-workspace">
        <h2 style={{ textAlign: 'center', color: '#2e7d32', fontWeight: 800 }}>Daftar Akun Baru</h2>
        
        {msg.text && (
          <div className={msg.type === 'error' ? 'banner-alert-red' : 'pwa-toast success-bold'} style={{ marginTop: 15 }}>
            {msg.text}
          </div>
        )}
        
        <form onSubmit={handleSubmit} className="flex-stack" style={{ marginTop: 20 }}>
           <label>Daftar sebagai:</label>
           <select 
             value={form.role} 
             onChange={e => setForm({...form, role: e.target.value})}
             style={{ padding: 14, borderRadius: 8, border: '1.5px solid #e0e0e0', fontSize: '1.05rem', background: '#fafafa' }}
           >
             <option value="FARMER">Petani</option>
             <option value="COLLECTOR">Pengepul</option>
           </select>

           <label style={{ marginTop: 15 }}>Nomor HP Aktif</label>
           <input type="tel" value={form.phoneNumber} onChange={e => setForm({...form, phoneNumber: e.target.value})} required placeholder="08XXXXXXXXX"/>
           
           <label style={{ marginTop: 15 }}>Buat Kata Sandi</label>
           <input type="password" value={form.password} onChange={e => setForm({...form, password: e.target.value})} required placeholder="Jangan bagikan ke orang lain" />

           <button type="submit" disabled={isLoading} className="btn-giant-green" style={{ marginTop: 25, background: '#f57c00' }}>
             {isLoading ? 'Mendaftar...' : 'Daftar Sekarang'}
           </button>
        </form>
        
        <button onClick={() => navigate('/login')} style={{ background: 'transparent', border: 'none', width: '100%', color: '#666', marginTop: 15, fontSize: '0.95rem', cursor: 'pointer', textDecoration: 'underline' }}>
          « Sudah punya akun? Masuk di sini
        </button>
      </div>
    </div>
  );
}
