import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import prisma from '../config/db.js';
import { sendSMS } from '../services/smsService.js';

// 1. MÜDÜR GİRİŞİ
export const managerLogin = async (req, res) => {
  const { studentId, password } = req.body;
  try {
    const user = await prisma.user.findFirst({
      where: { studentId, role: 'MANAGER' }
    });

    if (!user || !bcrypt.compareSync(password, user.passwordHash)) {
      return res.status(401).json({ message: 'Hatalı Okul Numarası veya Şifre!' });
    }

    if (!user.isActive) {
      return res.status(403).json({ message: 'Hesabınız pasife alınmış.' });
    }

    const token = jwt.sign(
      { id: user.id, role: user.role, fullName: user.fullName },
      process.env.JWT_SECRET,
      { expiresIn: '12h' }
    );

    res.json({ token, role: user.role, fullName: user.fullName });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Sunucu hatası.' });
  }
};

// 2. USTA 1. ADIM: TC & Telefon Kontrolü ve 2FA SMS Gönderimi
export const technicianRequestLogin = async (req, res) => {
  const { phoneNumber, tc } = req.body;
  try {
    const tech = await prisma.user.findFirst({
      where: {
        role: 'TECHNICIAN',
        OR: [
          { phoneNumber, tc },
          { phoneNumber: tc, tc: phoneNumber } // Her iki sıralamayı da tolere eder
        ]
      }
    });

    if (!tech) {
      return res.status(404).json({ message: 'Personel kaydı bulunamadı!' });
    }

    if (!tech.isActive) {
      return res.status(403).json({ message: 'Bu personelin yetkisi sonlandırılmıştır. Sisteme giriş yapamazsınız.' });
    }

    const smsCode = Math.floor(100000 + Math.random() * 900000).toString();
    const expires = new Date(Date.now() + 5 * 60 * 1000); // 5 dakika geçerli

    await prisma.user.update({
      where: { id: tech.id },
      data: { smsCode, smsCodeExpires: expires }
    });

    await sendSMS(tech.phoneNumber, `AnCar Personel Giriş Kodunuz: ${smsCode}`);
    res.json({ message: 'Doğrulama SMS kodu telefonunuza gönderildi.' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Sunucu hatası.' });
  }
};

// 2. USTA 2. ADIM: SMS Kod Doğrulaması
export const technicianVerifySms = async (req, res) => {
  const { tc, smsCode } = req.body;
  try {
    // Usta giriş ekranında TC'yi ya da telefonu yazmış olabilir
    const tech = await prisma.user.findFirst({
      where: { role: 'TECHNICIAN', OR: [{ tc }, { phoneNumber: tc }] }
    });

    if (!tech) {
      return res.status(404).json({ message: 'Personel bulunamadı!' });
    }

    if (!tech.isActive) {
      return res.status(403).json({ message: 'Bu personelin yetkisi sonlandırılmıştır. Sisteme giriş yapamazsınız.' });
    }

    if (tech.smsCode !== smsCode || !tech.smsCodeExpires || new Date() > tech.smsCodeExpires) {
      return res.status(400).json({ message: 'Hatalı veya süresi dolmuş doğrulama kodu!' });
    }

    await prisma.user.update({
      where: { id: tech.id },
      data: { smsCode: null, smsCodeExpires: null }
    });

    const token = jwt.sign(
      { id: tech.id, role: tech.role, fullName: tech.fullName },
      process.env.JWT_SECRET,
      { expiresIn: '12h' }
    );

    res.json({ token, role: tech.role, fullName: tech.fullName, technicianId: tech.id });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Sunucu hatası.' });
  }
};

// 3. MÜŞTERİ GİRİŞİ (TC + Plaka)
export const customerLogin = async (req, res) => {
  const { tc, plate } = req.body;
  try {
    const cleanPlate = plate.replace(/\s+/g, '').toUpperCase();
    const vehicle = await prisma.vehicle.findFirst({
      where: { customerTc: tc, plate: cleanPlate }
    });

    if (!vehicle) {
      return res.status(404).json({ message: 'Girdiğiniz TC ve plakaya ait servis kaydı bulunamadı!' });
    }

    const token = jwt.sign(
      { role: 'CUSTOMER', customerTc: tc, plate: cleanPlate, vehicleId: vehicle.id },
      process.env.JWT_SECRET,
      { expiresIn: '6h' }
    );

    res.json({ token, role: 'CUSTOMER', vehicleId: vehicle.id, plate: cleanPlate });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Sunucu hatası.' });
  }
};

// 4. TEK NOKTADAN AKILLI GİRİŞ (Müdür, Usta, Müşteri)
export const unifiedLogin = async (req, res) => {
  const { identifier, secret } = req.body;

  if (!identifier || !secret) {
    return res.status(400).json({ message: 'Lütfen kullanıcı adı ve şifrenizi girin.' });
  }

  const cleanIdentifier = String(identifier).trim();
  const cleanSecret = String(secret).trim();

  try {
    // 1. MÜDÜR SORGUSU (Öğrenci No + Şifre)
    const manager = await prisma.user.findFirst({
      where: { studentId: cleanIdentifier, role: 'MANAGER' }
    });

    if (manager) {
      const isPasswordMatch = bcrypt.compareSync(cleanSecret, manager.passwordHash);
      if (isPasswordMatch) {
        if (!manager.isActive) {
          return res.status(403).json({ message: 'Hesabınız pasife alınmış.' });
        }

        const token = jwt.sign(
          { id: manager.id, role: 'MANAGER', fullName: manager.fullName },
          process.env.JWT_SECRET,
          { expiresIn: '12h' }
        );
        return res.json({ status: 'SUCCESS', role: 'MANAGER', fullName: manager.fullName, token });
      }
    }

    // 2. TEKNİSYEN / USTA SORGUSU
    // Kullanıcı Adı: Telefon Numarası, Şifre: TC Kimlik Numarası (veya tersi)
    const technician = await prisma.user.findFirst({
      where: {
        role: 'TECHNICIAN',
        OR: [
          { phoneNumber: cleanIdentifier, tc: cleanSecret },
          { tc: cleanIdentifier, phoneNumber: cleanSecret }
        ]
      }
    });

    if (technician) {
      // İşten çıkarılmış usta kontrolü
      if (!technician.isActive) {
        return res.status(403).json({ message: 'Bu personelin yetkisi sonlandırılmıştır. Sisteme giriş yapamazsınız.' });
      }

      const smsCode = Math.floor(100000 + Math.random() * 900000).toString();
      const expires = new Date(Date.now() + 5 * 60 * 1000);

      await prisma.user.update({
        where: { id: technician.id },
        data: { smsCode, smsCodeExpires: expires }
      });

      await sendSMS(technician.phoneNumber, `AnCar Personel Giriş Kodunuz: ${smsCode}`);
      return res.json({ 
        status: 'REQUIRE_2FA', 
        role: 'TECHNICIAN', 
        phoneNumber: technician.phoneNumber,
        tc: technician.tc 
      });
    }

    // 3. MÜŞTERİ SORGUSU (TC + Plaka)
    const cleanPlate = cleanSecret.replace(/\s+/g, '').toUpperCase();
    // Aynı araç birden fazla kez servise gelmiş olabilir, en son kayıt gösterilir
    const vehicle = await prisma.vehicle.findFirst({
      where: { customerTc: cleanIdentifier, plate: cleanPlate },
      orderBy: { createdAt: 'desc' }
    });

    if (vehicle) {
      const token = jwt.sign(
        { role: 'CUSTOMER', customerTc: cleanIdentifier, plate: cleanPlate, vehicleId: vehicle.id },
        process.env.JWT_SECRET,
        { expiresIn: '6h' }
      );
      return res.json({ 
        status: 'SUCCESS', 
        role: 'CUSTOMER', 
        fullName: `${vehicle.brand} ${vehicle.model} Sahibi`,
        vehicleId: vehicle.id, 
        plate: cleanPlate, 
        token 
      });
    }

    return res.status(401).json({ message: 'Girdiğiniz bilgilerle eşleşen kullanıcı bulunamadı.' });
  } catch (error) {
    console.error('Login Hatası:', error);
    console.error(error);
    res.status(500).json({ message: 'Sunucu hatası.' });
  }
};