import express from 'express';
import {
  getWheelReport,
  getManagerAnalytics,
  getTechnicianAnalytics
} from '../controllers/reportController.js';
import { authGuard } from '../middleware/authGuard.js';
import { roleGuard } from '../middleware/roleGuard.js';

const router = express.Router();

router.use(authGuard);

router.get('/wheel', roleGuard('MANAGER'), getWheelReport);
router.get('/manager', roleGuard('MANAGER'), getManagerAnalytics);
router.get('/technician', roleGuard('TECHNICIAN'), getTechnicianAnalytics);

export default router;
