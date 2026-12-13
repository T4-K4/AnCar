import express from 'express';
import {
  getAllStaff,
  createStaff,
  updateStaff,
  deleteStaff
} from '../controllers/staffController.js';
import { authGuard } from '../middleware/authGuard.js';
import { roleGuard } from '../middleware/roleGuard.js';

const router = express.Router();

router.use(authGuard);

// Ustalar da listeyi görebilir (araç transferi için), değişiklikleri sadece müdür yapar
router.get('/', roleGuard('MANAGER', 'TECHNICIAN'), getAllStaff);
router.post('/', roleGuard('MANAGER'), createStaff);
router.put('/:id', roleGuard('MANAGER'), updateStaff);
router.delete('/:id', roleGuard('MANAGER'), deleteStaff);

export default router;
