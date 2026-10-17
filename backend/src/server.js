import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

import authRoutes from './routes/authRoutes.js';
import vehicleRoutes from './routes/vehicleRoutes.js';
import stockRoutes from './routes/stockRoutes.js';
import staffRoutes from './routes/staffRoutes.js';
import reportRoutes from './routes/reportRoutes.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Uploads klasörünü garantiye al: Eğer yoksa oluştur
const uploadsDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Statik Yükleme Klasörünü Dışarı Aç (Hem kök uploads hem de src altındakileri destekler)
app.use('/uploads', express.static(uploadsDir));
app.use('/uploads', express.static(path.resolve('uploads')));

// Test & Sağlık Kontrolü
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'AnCar Backend Servisi Aktif' });
});

// API Rotaları
app.use('/api/auth', authRoutes);
app.use('/api/vehicles', vehicleRoutes);
app.use('/api/stock', stockRoutes);
app.use('/api/staff', staffRoutes);
app.use('/api/reports', reportRoutes);

// Sunucuyu Dinlemeye Başla
app.listen(PORT, () => {
  console.log(`🚀 AnCar Backend Servisi ${PORT} portunda aktif ve dinleniyor.`);
});