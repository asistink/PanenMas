const express = require('express');
const router = express.Router();
const AuthController = require('../controllers/AuthController');

// Area Hijau Terbuka / Tanpa Token
router.post('/register', AuthController.register);
router.post('/login', AuthController.login);

// Kuasa Manipulasi Diri Warga
const { verifyJWT } = require('../middlewares/authMiddleware');
router.get('/profile', verifyJWT, AuthController.getProfile);
router.put('/profile', verifyJWT, AuthController.updateProfile);

module.exports = router;
