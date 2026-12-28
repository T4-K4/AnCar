import express from 'express';
import {
  registerVehicle,
  getAllVehicles,
  getVehicleById,
  assignTechnician,
  getMyVehicles,
  getAvailableVehicles,
  claimVehicle,
  updateVehicleStatus,
  updateWorkDetails,
  addUsedPart,
  removeUsedPart,
  requestTransfer,
  getPendingTransfers,
  respondTransfer,
  getCustomerVehicle
} from '../controllers/vehicleController.js';
import { authGuard } from '../middleware/authGuard.js';
import { roleGuard } from '../middleware/roleGuard.js';
import { upload } from '../middleware/uploadMiddleware.js';

const router = express.Router();

router.use(authGuard);

const manager = roleGuard('MANAGER');
const technician = roleGuard('TECHNICIAN');
const staff = roleGuard('MANAGER', 'TECHNICIAN');

// Sabit adresler, /:id'den önce tanımlanmalı
router.get('/my', technician, getMyVehicles);
router.get('/available', technician, getAvailableVehicles);
router.get('/transfers/pending', technician, getPendingTransfers);
router.put('/transfer/:transferId/respond', technician, respondTransfer);
router.get('/customer/:id', roleGuard('CUSTOMER'), getCustomerVehicle);

// Müdür
router.get('/', manager, getAllVehicles);
router.post('/register', manager, upload.fields([
  { name: 'photoFront', maxCount: 1 },
  { name: 'photoBack', maxCount: 1 },
  { name: 'photoRight', maxCount: 1 },
  { name: 'photoLeft', maxCount: 1 }
]), registerVehicle);
router.put('/:id/assign', manager, assignTechnician);

// Usta (durum değişikliğini müdür de teslim için kullanır)
router.get('/:id', staff, getVehicleById);
router.put('/:id/claim', technician, claimVehicle);
router.put('/:id/status', staff, updateVehicleStatus);
router.put('/:id/work', technician, updateWorkDetails);
router.post('/:id/parts', technician, addUsedPart);
router.delete('/:id/parts/:usedPartId', technician, removeUsedPart);
router.post('/:id/transfer', technician, requestTransfer);

export default router;
