import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
// backend/uploads klasörü (server.js de aynı klasörü dışarı açar)
const UPLOADS_ROOT = path.join(__dirname, '../../uploads');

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
    const ext = path.extname(file.originalname);
    cb(null, `${file.fieldname}-${uniqueSuffix}${ext}`);
  }
});

// Sadece resim dosyalarını kabul et
const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image/')) cb(null, true);
  else cb(new Error('Sadece resim dosyası yüklenebilir.'));
};

export const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 10 * 1024 * 1024 }
});

// Veritabanına "parts/dosya.png" gibi klasörüyle birlikte kaydedilecek yol
export const storedPath = (file) => (file ? `${getSubFolder(file.fieldname)}/${file.filename}` : null);
