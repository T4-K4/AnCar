import express from 'express';
import { 
  getAllStaff, 
  createStaff, 
  updateStaff, 
  deleteStaff 
} from '../controllers/staffController.js';
import { verifyToken } from '../middleware/authMiddleware.js';

const router = express.Router();

// Tüm rotalar oturum kontrolüyle çalışır
router.get('/', verifyToken, getAllStaff);
router.post('/', verifyToken, createStaff);
router.put('/:id', verifyToken, updateStaff);
router.delete('/:id', verifyToken, deleteStaff);

export default router;