import express from 'express';
import { 
  getWheelReport, 
  getManagerAnalytics, 
  getTechnicianAnalytics 
} from '../controllers/reportController.js';

const router = express.Router();

router.get('/wheel', getWheelReport);
router.get('/manager', getManagerAnalytics);
router.get('/technician', getTechnicianAnalytics);

export default router;