/**
 * @module App
 * @desc Integrasi sirkuit kelistrikan *Express Router*, pelindung CORS, hingga penjaga pintu JWT Murni.
 * @author Panenmas Agent
 * @version 1.0.3 (Konsolidasi Rute Agraria Lahan)
 */

const express = require('express');
const cors = require('cors');

const authRoutes = require('./routes/authRoutes');
const farmLogRoutes = require('./routes/farmLogRoutes');
const exportRoutes = require('./routes/exportRoutes');
const landPlotRoutes = require('./routes/landPlotRoutes');
const { verifyJWT } = require('./middlewares/authMiddleware');

const app = express();

app.use(cors({ origin: '*' }));
app.use(express.json());

// Gerbang Terbuka (Public Endpoints)
app.use('/api/v1/auth', authRoutes);

// Gerbang Terkarantina JWT (Protected Endpoints)
app.use('/api/v1/farm_logs', verifyJWT, farmLogRoutes); // Mutlak JWT Check
app.use('/api/v1/export', exportRoutes); 
app.use('/api/v1/land_plots', landPlotRoutes); // Blok Eksekusi Persawahan & Otorisasi Desa

// Global Error Catcher Boundary
app.use((err, req, res, next) => {
  console.error('[BENCANA PELADEN - TRACE]:', err.message);
  res.status(500).json({ status: 'error-fatal', message: err.message });
});

module.exports = app;
