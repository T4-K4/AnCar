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
import { upload } from '../middleware/uploadMiddleware.js';

const router = express.Router();

router.use(authGuard);

// Depo Rotaları
router.get('/warehouses', getAllWarehousesWithShelves);
router.post('/warehouses', createWarehouse);
router.put('/warehouses/:id', updateWarehouse);
router.delete('/warehouses/:id', deleteWarehouse);

// Parça Rotaları
router.post('/parts', upload.single('photo'), addPartToStock);
router.put('/parts/:id', upload.single('photo'), updatePart);
router.delete('/parts/:id', deletePart);
router.get('/parts/search', searchParts);

export default router;