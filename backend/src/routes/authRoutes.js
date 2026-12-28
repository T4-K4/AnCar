import express from 'express';
import { unifiedLogin, technicianVerifySms } from '../controllers/authController.js';
import { rateLimit } from '../middleware/rateLimit.js';

const router = express.Router();

// 15 dakikada en fazla 20 giriş denemesi
router.use(rateLimit({ max: 20, windowMinutes: 15 }));

// Tek akıllı giriş noktası
router.post('/login', unifiedLogin);

// Teknisyen SMS onay rotası
router.post('/tech/verify-sms', technicianVerifySms);

export default router;