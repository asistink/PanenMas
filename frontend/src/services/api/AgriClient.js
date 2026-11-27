import axios from 'axios';

/**
 * @module AgriClient
 * @desc Kendaraan utama pertukaran HTTP yang secara otomatis menyusupkan panji `Bearer Token` ke mesin API Utama Node.
 */
// Gerbang API bisa diarahkan lewat env `VITE_API_URL`.
// - Kosong (default): pakai path relatif `/api/v1` — cocok saat backend di-proxy
//   (Nginx Docker, atau Vite dev proxy). Browser hanya berbicara ke satu origin.
// - Diisi URL publik: dipakai saat frontend berjalan terpisah dari backend
//   (misal frontend di Vercel, backend di VPS/tunnel).
const AgriClient = axios.create({
  baseURL: `${import.meta.env.VITE_API_URL || ''}/api/v1`,
  timeout: 10000, // Putus arang jika 10 detik tak ada sinyal
});

// Penempelan Sabuk Pengaman JWT pada Tiap Panggilan Keluar
AgriClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('panenmas_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => Promise.reject(error));

// Penahan Benturan JWT Kedaluwarsa/Tidak Sah (401 / 403)
AgriClient.interceptors.response.use(
  (response) => response,
  (error) => {
    // Apabila dinding Express menolak sandi JWT (401 Unauthorized)
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('panenmas_token');
      localStorage.removeItem('panenmas_role');
      // Seret secara paksa ke luar pintu
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default AgriClient;
