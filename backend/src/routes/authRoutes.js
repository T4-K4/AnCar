import express from 'express';
import { unifiedLogin } from '../controllers/authController.js';
import { rateLimit } from '../middleware/rateLimit.js';

const router = express.Router();

// 15 dakikada en fazla 20 giriş denemesi (şifre tahminine karşı)
router.post('/login', rateLimit({ max: 20, windowMinutes: 15 }), unifiedLogin);

export default router;
