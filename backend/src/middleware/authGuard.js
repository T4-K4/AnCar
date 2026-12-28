import jwt from 'jsonwebtoken';
import prisma from '../config/db.js';

// Oturum anahtarını doğrular ve kullanıcıyı req.user'a koyar
export const authGuard = async (req, res, next) => {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Oturum açılmamış. Lütfen giriş yapın.' });
  }

  try {
    req.user = jwt.verify(header.slice(7), process.env.JWT_SECRET, { algorithms: ['HS256'] });
  } catch {
    return res.status(401).json({ message: 'Geçersiz veya süresi dolmuş oturum.' });
  }

  // Personelin hesabı sonradan pasife alındıysa eski anahtarı da geçersiz olur
  if (req.user.role !== 'CUSTOMER') {
    const user = await prisma.user.findUnique({ where: { id: req.user.id }, select: { isActive: true } });
    if (!user?.isActive) return res.status(401).json({ message: 'Hesabınız pasif durumda.' });
  }
  next();
};
