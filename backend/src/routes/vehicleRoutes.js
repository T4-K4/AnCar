import express from 'express';
import { 
  registerVehicle, 
  getAllVehicles, 
  getVehicleById 
} from '../controllers/vehicleController.js';
import { authGuard } from '../middleware/authGuard.js';
import { upload } from '../middleware/uploadMiddleware.js';

const router = express.Router();

router.use(authGuard);

router.get('/', getAllVehicles);
router.get('/:id', getVehicleById);
router.post('/register', upload.fields([
  { name: 'photoFront', maxCount: 1 },
  { name: 'photoBack', maxCount: 1 },
  { name: 'photoRight', maxCount: 1 },
  { name: 'photoLeft', maxCount: 1 }
]), registerVehicle);

export default router;