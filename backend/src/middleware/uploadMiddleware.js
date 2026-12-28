import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
// backend/uploads klasörü (server.js de aynı klasörü dışarı açar)
const UPLOADS_ROOT = process.env.UPLOAD_DIR || path.join(__dirname, '../../uploads');

// Parça fotoğrafı 'photo' alanıyla, araç fotoğrafları 'photoFront' vb. alanlarla gelir
export const getSubFolder = (fieldname) => (fieldname === 'photo' ? 'parts' : 'vehicles');

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dest = path.join(UPLOADS_ROOT, getSubFolder(file.fieldname));
    if (!fs.existsSync(dest)) {
      fs.mkdirSync(dest, { recursive: true });
    }
    cb(null, dest);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    // Uzantı kullanıcının dosya adından değil, kabul edilen türden alınır
    cb(null, `${file.fieldname}-${uniqueSuffix}${ALLOWED[file.mimetype]}`);
  }
});

// Sadece bu resim türleri kabul edilir (SVG gibi kod içerebilen türler kapalı)
const ALLOWED = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp', 'image/avif': '.avif' };

const fileFilter = (req, file, cb) => {
  if (ALLOWED[file.mimetype]) cb(null, true);
  else cb(new Error('Sadece JPG, PNG, WEBP veya AVIF resim yüklenebilir.'));
};

export const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024, files: 4 }
});

// Veritabanına "parts/dosya.png" gibi klasörüyle birlikte kaydedilecek yol
export const storedPath = (file) => (file ? `${getSubFolder(file.fieldname)}/${file.filename}` : null);
