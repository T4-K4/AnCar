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
import { securityHeaders, errorHandler } from './middleware/security.js';

dotenv.config();

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  console.error('JWT_SECRET tanımlı değil ya da 32 karakterden kısa. backend/.env dosyasını kontrol et.');
  process.exit(1);
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.disable('x-powered-by');
app.set('trust proxy', 1); // Railway gibi bir proxy arkasında gerçek kullanıcı IP'si
app.use(securityHeaders);
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json({ limit: '100kb' }));
app.use(express.urlencoded({ extended: true, limit: '100kb' }));

// Yüklenen fotoğraflar (yayında kalıcı diske yazılması için UPLOAD_DIR ile değiştirilebilir)
const uploadsDir = process.env.UPLOAD_DIR || path.join(__dirname, '../uploads');
fs.mkdirSync(uploadsDir, { recursive: true });
app.use('/uploads', express.static(uploadsDir));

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

// Yayında frontend de aynı sunucudan verilir (tek link)
const frontendDist = path.join(__dirname, '../../frontend/dist');
if (fs.existsSync(frontendDist)) {
  app.use(express.static(frontendDist));
  app.get(/^(?!\/api|\/uploads).*/, (req, res) => res.sendFile(path.join(frontendDist, 'index.html')));
}

// Hata yakalayıcı en sonda olmalı
app.use(errorHandler);

// Sunucuyu Dinlemeye Başla
app.listen(PORT, () => {
  console.log(`🚀 AnCar Backend Servisi ${PORT} portunda aktif ve dinleniyor.`);
});