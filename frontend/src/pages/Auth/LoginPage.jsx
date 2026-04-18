import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AgriClient from '../../services/api/AgriClient';

export default function LoginPage() {
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);
    try {
      const res = await AgriClient.post('/auth/login', { phoneNumber: phone, password });
      
      // Simpan token ke memori HP
      localStorage.setItem('panenmas_token', res.data.token);
      localStorage.setItem('panenmas_role', res.data.role);
      
      // Arahkan ke halaman utama sesuai peran pengguna
      window.location.href = '/'; 
    } catch (err) {
      setError(err.response?.data?.message || 'Server sedang gangguan atau tidak ada koneksi internet.');
      setIsLoading(false);
    }
  };

  return (
    <div className="pwa-mobile-canvas" style={{ display: 'flex', flexDirection: 'column', height: '100vh', justifyContent: 'center' }}>
      <div className="form-workspace">
        <h2 style={{ textAlign: 'center', color: '#1b5e20', marginBottom: 30, fontWeight: 800 }}>Panenmas 🌾</h2>
        
        {error && <div className="banner-alert-red">⚠️ {error}</div>}
        
        <form onSubmit={handleLogin} className="flex-stack">
          <label>Nomor HP</label>
          <input type="tel" value={phone} onChange={e => setPhone(e.target.value)} required placeholder="Contoh: 08123456789" />
          
          <label style={{ marginTop: 15 }}>Kata Sandi</label>
          <input type="password" value={password} onChange={e => setPassword(e.target.value)} required placeholder="•••••••••" />
          
          <button type="submit" disabled={isLoading} className="btn-giant-green" style={{ marginTop: 25 }}>
            {isLoading ? 'Sedang masuk...' : 'Masuk'}
          </button>
        </form>
        
        <p style={{ textAlign: 'center', marginTop: 30, fontSize: '0.95rem' }}>
          Belum punya akun? <br/>
          <span onClick={() => navigate('/register')} style={{ color: '#2e7d32', fontWeight: 'bold', cursor: 'pointer', textDecoration: 'underline', marginTop: 5, display: 'inline-block' }}>Daftar di sini</span>
        </p>
      </div>
    </div>
  );
}
