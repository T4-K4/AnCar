import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import prisma from '../config/db.js';

// Oturum anahtarı üretir (müdür ve usta 12 saat, müşteri 6 saat)
const sign = (payload, hours) => jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: `${hours}h` });

// Tek giriş noktası: sistem müdür, usta veya müşteri olduğunu kendisi anlar
export const unifiedLogin = async (req, res) => {
  const identifier = String(req.body.identifier || '').trim();
  const secret = String(req.body.secret || '').trim();

  if (!identifier || !secret) {
    return res.status(400).json({ message: 'Lütfen kullanıcı adı ve şifrenizi girin.' });
  }

  try {
    // 1. Müdür: okul numarası + şifre
    const manager = await prisma.user.findFirst({ where: { studentId: identifier, role: 'MANAGER' } });
    if (manager && bcrypt.compareSync(secret, manager.passwordHash)) {
      if (!manager.isActive) return res.status(403).json({ message: 'Hesabınız pasife alınmış.' });
      const token = sign({ id: manager.id, role: 'MANAGER', fullName: manager.fullName }, 12);
      return res.json({ status: 'SUCCESS', role: 'MANAGER', fullName: manager.fullName, token });
    }

    // 2. Usta: telefon + TC (hangi sırayla yazılırsa yazılsın)
    const technician = await prisma.user.findFirst({
      where: {
        role: 'TECHNICIAN',
        OR: [
          { phoneNumber: identifier, tc: secret },
          { tc: identifier, phoneNumber: secret }
        ]
      }
    });
    if (technician) {
      if (!technician.isActive) {
        return res.status(403).json({ message: 'Bu personelin yetkisi sonlandırılmıştır. Sisteme giriş yapamazsınız.' });
      }
      const token = sign({ id: technician.id, role: 'TECHNICIAN', fullName: technician.fullName }, 12);
      return res.json({
        status: 'SUCCESS',
        role: 'TECHNICIAN',
        fullName: technician.fullName,
        technicianId: technician.id,
        token
      });
    }

    // 3. Müşteri: TC + plaka (aynı araç birden fazla geldiyse en son kayıt)
    const plate = secret.replace(/\s+/g, '').toUpperCase();
    const vehicle = await prisma.vehicle.findFirst({
      where: { customerTc: identifier, plate },
      orderBy: { createdAt: 'desc' }
    });
    if (vehicle) {
      const token = sign({ role: 'CUSTOMER', customerTc: identifier, plate, vehicleId: vehicle.id }, 6);
      return res.json({
        status: 'SUCCESS',
        role: 'CUSTOMER',
        fullName: `${vehicle.brand} ${vehicle.model} Sahibi`,
        vehicleId: vehicle.id,
        plate,
        token
      });
    }

    return res.status(401).json({ message: 'Girdiğiniz bilgilerle eşleşen kullanıcı bulunamadı.' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Sunucu hatası.' });
  }
};
