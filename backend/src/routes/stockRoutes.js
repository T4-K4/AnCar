import express from 'express';
import { 
  createWarehouse, 
  getAllWarehousesWithShelves, 
  addPartToStock, 
  searchParts,
  updateWarehouse,
  deleteWarehouse,
  updatePart,
  deletePart
} from '../controllers/stockController.js';
import { authGuard } from '../middleware/authGuard.js';
import { roleGuard } from '../middleware/roleGuard.js';
import { upload } from '../middleware/uploadMiddleware.js';

const router = express.Router();

router.use(authGuard);

const managerOnly = roleGuard('MANAGER');
const staffOnly = roleGuard('MANAGER', 'TECHNICIAN');

// Depo Rotaları
router.get('/warehouses', staffOnly, getAllWarehousesWithShelves);
router.post('/warehouses', managerOnly, createWarehouse);
router.put('/warehouses/:id', managerOnly, updateWarehouse);
router.delete('/warehouses/:id', managerOnly, deleteWarehouse);

// Parça Rotaları
router.post('/parts', managerOnly, upload.single('photo'), addPartToStock);
router.put('/parts/:id', managerOnly, upload.single('photo'), updatePart);
router.delete('/parts/:id', managerOnly, deletePart);
router.get('/parts/search', staffOnly, searchParts);

export default router;