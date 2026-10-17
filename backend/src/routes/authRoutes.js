import express from 'express';
import { unifiedLogin, technicianVerifySms } from '../controllers/authController.js';

const router = express.Router();

// Tek akıllı giriş noktası
router.post('/login', unifiedLogin);

// Teknisyen SMS onay rotası
router.post('/tech/verify-sms', technicianVerifySms);

export default router;