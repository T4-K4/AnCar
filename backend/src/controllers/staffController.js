import prisma from '../config/db.js';
import bcrypt from 'bcryptjs';

// Personelleri Listele
const MANAGER_FIELDS = { id: true, fullName: true, phoneNumber: true, tc: true, age: true, role: true, isActive: true, createdAt: true };
// Usta sadece devir için isim listesini görür, kişisel bilgileri görmez
const TECH_FIELDS = { id: true, fullName: true, isActive: true };

export const getAllStaff = async (req, res) => {
  try {
    const isManager = req.user.role === 'MANAGER';
    const staff = await prisma.user.findMany({
      where: { role: 'TECHNICIAN', ...(isManager ? {} : { isActive: true }) },
      select: isManager ? MANAGER_FIELDS : TECH_FIELDS,
      orderBy: { createdAt: 'desc' }
    });
    return res.status(200).json({ success: true, data: staff });
  } catch (error) {
    console.error('getAllStaff Error:', error);
    return res.status(500).json({ success: false, message: 'Personel listesi alınamadı.' });
  }
};

// Yeni Personel Ekle
export const createStaff = async (req, res) => {
  try {
    const { fullName, phoneNumber, tc, age } = req.body;

    if (!fullName || !phoneNumber) {
      return res.status(400).json({ success: false, message: 'Ad Soyad ve Telefon zorunludur.' });
    }

    const cleanPhone = phoneNumber.trim();
    const cleanTc = tc ? tc.trim() : null;

    // Telefon veya TC zaten kayıtlı mı kontrolü
    const orConditions = [{ phoneNumber: cleanPhone }];
    if (cleanTc) {
      orConditions.push({ tc: cleanTc });
    }

    const existing = await prisma.user.findFirst({
      where: { OR: orConditions }
    });

    if (existing) {
      return res.status(400).json({ success: false, message: 'Bu telefon numarası veya TC zaten kayıtlı.' });
    }

    // Şifre: TC varsa TC, yoksa telefon numarası hashlenir
    const rawPass = cleanTc || cleanPhone;
    const hash = await bcrypt.hash(rawPass, 10);

    const newStaff = await prisma.user.create({
      data: {
        fullName: fullName.trim(),
        phoneNumber: cleanPhone,
        tc: cleanTc,
        age: age ? parseInt(age) : null,
        passwordHash: hash,
        role: 'TECHNICIAN'
      },
      select: {
        id: true,
        fullName: true,
        phoneNumber: true,
        tc: true,
        age: true,
        role: true
      }
    });

    return res.status(201).json({ success: true, message: 'Personel başarıyla kaydedildi.', data: newStaff });
  } catch (error) {
    console.error('createStaff Error:', error);
    return res.status(500).json({ success: false, message: 'Sunucu hatası.' });
  }
};

// Personel Güncelle
export const updateStaff = async (req, res) => {
  try {
    const { id } = req.params;
    const { fullName, phoneNumber, tc, age } = req.body;

    const updateData = {};
    if (fullName) updateData.fullName = fullName.trim();
    if (phoneNumber) updateData.phoneNumber = phoneNumber.trim();
    if (tc) {
      updateData.tc = tc.trim();
      updateData.passwordHash = await bcrypt.hash(tc.trim(), 10);
    }
    if (age !== undefined && age !== '') {
      updateData.age = parseInt(age);
    }

    const updated = await prisma.user.update({
      where: { id },
      data: updateData,
      select: {
        id: true,
        fullName: true,
        phoneNumber: true,
        tc: true,
        age: true,
        role: true
      }
    });

    return res.status(200).json({ success: true, message: 'Personel güncellendi.', data: updated });
  } catch (error) {
    console.error('updateStaff Error:', error);
    return res.status(500).json({ success: false, message: 'Sunucu hatası.' });
  }
};

// Personel İşten Çıkar
// Kayıt silinmez, pasife alınır. Böylece geçmiş araç ve transfer kayıtları bozulmaz.
export const deleteStaff = async (req, res) => {
  try {
    const { id } = req.params;

    await prisma.user.update({
      where: { id },
      data: { isActive: false }
    });

    return res.status(200).json({ success: true, message: 'Personel pasife alındı.' });
  } catch (error) {
    console.error('deleteStaff Error:', error);
    return res.status(500).json({ success: false, message: 'Sunucu hatası.' });
  }
};
