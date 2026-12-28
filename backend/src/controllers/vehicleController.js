import prisma from '../config/db.js';
import { storedPath } from '../middleware/uploadMiddleware.js';

// Aracın geçebileceği durumlar ve kimin hangi geçişi yapabileceği
const TECH_TRANSITIONS = {
  QUEUED: ['IN_PROGRESS'],
  IN_PROGRESS: ['ON_HOLD', 'READY_FOR_DELIVERY'],
  ON_HOLD: ['IN_PROGRESS'],
  READY_FOR_DELIVERY: ['IN_PROGRESS'] // usta eksik bir şey fark ederse geri alabilir
};
const MANAGER_TRANSITIONS = {
  READY_FOR_DELIVERY: ['DELIVERED']
};

// Parça işlemleri sadece araç üzerinde çalışılırken yapılabilir
const EDITABLE_STATUSES = ['IN_PROGRESS', 'ON_HOLD'];

const vehicleDetailInclude = {
  technician: { select: { id: true, fullName: true, phoneNumber: true } },
  usedParts: {
    include: { part: { select: { id: true, name: true, partCode: true, unitPrice: true } } },
    orderBy: { addedAt: 'asc' }
  }
};

// Toplam ücret = işçilik + (kullanılan parça adedi × birim fiyat)
const recalcTotal = async (tx, vehicleId) => {
  const vehicle = await tx.vehicle.findUnique({
    where: { id: vehicleId },
    include: { usedParts: { include: { part: true } } }
  });
  const partsTotal = vehicle.usedParts.reduce((sum, u) => sum + u.quantity * u.part.unitPrice, 0);
  return tx.vehicle.update({
    where: { id: vehicleId },
    data: { totalPrice: vehicle.laborPrice + partsTotal },
    include: vehicleDetailInclude
  });
};

// Ustanın sadece kendisine atanmış araç üzerinde işlem yapmasını sağlar
const findOwnVehicle = async (req, res) => {
  const vehicle = await prisma.vehicle.findUnique({ where: { id: req.params.id } });
  if (!vehicle) {
    res.status(404).json({ message: 'Araç bulunamadı!' });
    return null;
  }
  if (req.user.role === 'TECHNICIAN' && vehicle.technicianId !== req.user.id) {
    res.status(403).json({ message: 'Bu araç size atanmamış.' });
    return null;
  }
  return vehicle;
};

// ---------------- MÜDÜR ----------------

export const getAllVehicles = async (req, res) => {
  try {
    const vehicles = await prisma.vehicle.findMany({
      include: { technician: { select: { id: true, fullName: true } } },
      orderBy: { createdAt: 'desc' }
    });
    res.json(vehicles);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Araçlar listelenirken hata oluştu.' });
  }
};

export const getVehicleById = async (req, res) => {
  try {
    const vehicle = await findOwnVehicle(req, res);
    if (!vehicle) return;
    const full = await prisma.vehicle.findUnique({ where: { id: vehicle.id }, include: vehicleDetailInclude });
    res.json(full);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Araç bilgisi alınamadı.' });
  }
};

export const registerVehicle = async (req, res) => {
  try {
    const { plate, brand, model, km, customerTc, customerPhone, customerComplaint } = req.body;

    const files = req.files || {};
    const photoFront = storedPath(files.photoFront?.[0]) || '';
    const photoBack = storedPath(files.photoBack?.[0]) || '';
    const photoRight = storedPath(files.photoRight?.[0]) || '';
    const photoLeft = storedPath(files.photoLeft?.[0]) || '';

    const cleanPlate = (plate || '').replace(/\s+/g, '').toUpperCase();
    if (!cleanPlate || !brand || !model || !customerTc) {
      return res.status(400).json({ message: 'Plaka, marka, model ve müşteri TC zorunludur.' });
    }

    // Aynı plakanın teslim edilmemiş bir kaydı varsa yenisi açılamaz.
    // Teslim edilmiş eski kayıtlar geçmiş olarak kalır, araç tekrar servise girebilir.
    const openRecord = await prisma.vehicle.findFirst({
      where: { plate: cleanPlate, status: { not: 'DELIVERED' } }
    });
    if (openRecord) {
      return res.status(400).json({ message: 'Bu plakaya ait açık bir servis kaydı zaten bulunuyor!' });
    }

    const newVehicle = await prisma.vehicle.create({
      data: {
        plate: cleanPlate,
        brand,
        model,
        km: parseInt(km) || 0,
        customerTc,
        customerPhone,
        customerComplaint,
        photoFront,
        photoBack,
        photoRight,
        photoLeft,
        status: 'QUEUED'
      }
    });

    res.status(201).json(newVehicle);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Araç kaydedilemedi.' });
  }
};

// Müdür aracı bir ustaya atar
export const assignTechnician = async (req, res) => {
  try {
    const { technicianId } = req.body;
    const vehicle = await prisma.vehicle.findUnique({ where: { id: req.params.id } });
    if (!vehicle) return res.status(404).json({ message: 'Araç bulunamadı!' });
    if (vehicle.status === 'DELIVERED') {
      return res.status(400).json({ message: 'Teslim edilmiş araca usta atanamaz.' });
    }

    const tech = await prisma.user.findFirst({ where: { id: technicianId, role: 'TECHNICIAN', isActive: true } });
    if (!tech) return res.status(400).json({ message: 'Seçilen usta bulunamadı veya aktif değil.' });

    const updated = await prisma.vehicle.update({
      where: { id: vehicle.id },
      data: { technicianId: tech.id },
      include: { technician: { select: { id: true, fullName: true } } }
    });
    res.json(updated);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Usta atanamadı.' });
  }
};

// ---------------- USTA ----------------

// Ustanın üzerindeki, henüz teslim edilmemiş araçlar
export const getMyVehicles = async (req, res) => {
  try {
    const vehicles = await prisma.vehicle.findMany({
      where: { technicianId: req.user.id, status: { not: 'DELIVERED' } },
      include: vehicleDetailInclude,
      orderBy: { createdAt: 'asc' }
    });
    res.json(vehicles);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Araçlar alınamadı.' });
  }
};

// Henüz kimseye atanmamış, sıradaki araçlar
export const getAvailableVehicles = async (req, res) => {
  try {
    const vehicles = await prisma.vehicle.findMany({
      where: { technicianId: null, status: 'QUEUED' },
      select: { id: true, plate: true, brand: true, model: true, km: true, customerComplaint: true, status: true, createdAt: true },
      orderBy: { createdAt: 'asc' }
    });
    res.json(vehicles);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Araçlar alınamadı.' });
  }
};

// Usta boştaki aracı kendi üzerine alır. Aynı anda iki usta denerse sadece biri alabilir.
export const claimVehicle = async (req, res) => {
  try {
    const { count } = await prisma.vehicle.updateMany({
      where: { id: req.params.id, technicianId: null, status: 'QUEUED' },
      data: { technicianId: req.user.id }
    });
    if (count === 0) return res.status(400).json({ message: 'Bu araç artık boşta değil.' });
    const vehicle = await prisma.vehicle.findUnique({ where: { id: req.params.id }, include: vehicleDetailInclude });
    res.json(vehicle);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Araç alınamadı.' });
  }
};

// Durum değiştirme (usta: iş akışı, müdür: teslim)
export const updateVehicleStatus = async (req, res) => {
  try {
    const vehicle = await findOwnVehicle(req, res);
    if (!vehicle) return;

    const { status, holdReason } = req.body;
    const rules = req.user.role === 'MANAGER' ? MANAGER_TRANSITIONS : TECH_TRANSITIONS;
    const allowed = rules[vehicle.status] || [];

    if (!allowed.includes(status)) {
      return res.status(400).json({ message: 'Bu durum değişikliği yapılamaz.' });
    }
    if (status === 'ON_HOLD' && !holdReason?.trim()) {
      return res.status(400).json({ message: 'Bekleme nedeni yazılmalı.' });
    }

    const updated = await prisma.vehicle.update({
      where: { id: vehicle.id },
      data: {
        status,
        holdReason: status === 'ON_HOLD' ? holdReason.trim() : null
      },
      include: vehicleDetailInclude
    });
    res.json(updated);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Durum güncellenemedi.' });
  }
};

// Usta notu ve işçilik ücreti
export const updateWorkDetails = async (req, res) => {
  try {
    const vehicle = await findOwnVehicle(req, res);
    if (!vehicle) return;
    if (vehicle.status === 'DELIVERED') {
      return res.status(400).json({ message: 'Teslim edilmiş araç düzenlenemez.' });
    }

    const { technicianNote, laborPrice } = req.body;
    const labor = laborPrice === undefined ? vehicle.laborPrice : parseFloat(laborPrice);
    if (Number.isNaN(labor) || labor < 0) {
      return res.status(400).json({ message: 'İşçilik ücreti geçersiz.' });
    }

    const updated = await prisma.$transaction(async (tx) => {
      await tx.vehicle.update({
        where: { id: vehicle.id },
        data: {
          technicianNote: technicianNote ?? vehicle.technicianNote,
          laborPrice: labor
        }
      });
      return recalcTotal(tx, vehicle.id);
    });
    res.json(updated);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Bilgiler kaydedilemedi.' });
  }
};

// Araca parça ekle: stoktan düşer, toplam ücrete eklenir
export const addUsedPart = async (req, res) => {
  try {
    const vehicle = await findOwnVehicle(req, res);
    if (!vehicle) return;
    if (!EDITABLE_STATUSES.includes(vehicle.status)) {
      return res.status(400).json({ message: 'Parça eklemek için araç işlemde olmalı.' });
    }

    const { partId } = req.body;
    const quantity = parseInt(req.body.quantity) || 1;
    if (quantity < 1) return res.status(400).json({ message: 'Adet en az 1 olmalı.' });

    const updated = await prisma.$transaction(async (tx) => {
      const part = await tx.part.findUnique({ where: { id: partId } });
      if (!part) throw Object.assign(new Error('Parça bulunamadı.'), { status: 404 });
      if (part.quantity < quantity) {
        throw Object.assign(new Error(`Stokta yeterli parça yok. Mevcut: ${part.quantity}`), { status: 400 });
      }

      await tx.part.update({ where: { id: part.id }, data: { quantity: { decrement: quantity } } });

      // Aynı parça daha önce eklendiyse adedini artır
      const existing = await tx.usedPart.findFirst({ where: { vehicleId: vehicle.id, partId: part.id } });
      if (existing) {
        await tx.usedPart.update({ where: { id: existing.id }, data: { quantity: { increment: quantity } } });
      } else {
        await tx.usedPart.create({ data: { vehicleId: vehicle.id, partId: part.id, quantity } });
      }
      return recalcTotal(tx, vehicle.id);
    });

    res.status(201).json(updated);
  } catch (error) {
    if (!error.status) console.error(error);
    res.status(error.status || 500).json({ message: error.status ? error.message : 'Sunucu hatası.' });
  }
};

// Araçtan parça çıkar: stoğa geri döner
export const removeUsedPart = async (req, res) => {
  try {
    const vehicle = await findOwnVehicle(req, res);
    if (!vehicle) return;
    if (!EDITABLE_STATUSES.includes(vehicle.status)) {
      return res.status(400).json({ message: 'Parça çıkarmak için araç işlemde olmalı.' });
    }

    const updated = await prisma.$transaction(async (tx) => {
      const used = await tx.usedPart.findFirst({ where: { id: req.params.usedPartId, vehicleId: vehicle.id } });
      if (!used) throw Object.assign(new Error('Kayıt bulunamadı.'), { status: 404 });

      await tx.part.update({ where: { id: used.partId }, data: { quantity: { increment: used.quantity } } });
      await tx.usedPart.delete({ where: { id: used.id } });
      return recalcTotal(tx, vehicle.id);
    });

    res.json(updated);
  } catch (error) {
    if (!error.status) console.error(error);
    res.status(error.status || 500).json({ message: error.status ? error.message : 'Sunucu hatası.' });
  }
};

// ---------------- TRANSFER ----------------

export const requestTransfer = async (req, res) => {
  try {
    const vehicle = await findOwnVehicle(req, res);
    if (!vehicle) return;
    if (vehicle.status === 'DELIVERED') {
      return res.status(400).json({ message: 'Teslim edilmiş araç devredilemez.' });
    }

    const { targetTechnicianId } = req.body;
    if (targetTechnicianId === req.user.id) {
      return res.status(400).json({ message: 'Aracı kendinize devredemezsiniz.' });
    }

    const target = await prisma.user.findFirst({
      where: { id: targetTechnicianId, role: 'TECHNICIAN', isActive: true }
    });
    if (!target) return res.status(400).json({ message: 'Seçilen usta bulunamadı veya aktif değil.' });

    const pending = await prisma.vehicleTransfer.findFirst({
      where: { vehicleId: vehicle.id, status: 'PENDING' }
    });
    if (pending) return res.status(400).json({ message: 'Bu araç için zaten bekleyen bir devir talebi var.' });

    const transfer = await prisma.vehicleTransfer.create({
      data: { vehicleId: vehicle.id, fromTechnicianId: req.user.id, toTechnicianId: target.id }
    });
    res.status(201).json(transfer);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Devir talebi oluşturulamadı.' });
  }
};

export const getPendingTransfers = async (req, res) => {
  try {
    const transfers = await prisma.vehicleTransfer.findMany({
      where: { toTechnicianId: req.user.id, status: 'PENDING' },
      include: {
        vehicle: { select: { id: true, plate: true, brand: true, model: true } },
        fromTechnician: { select: { fullName: true } }
      },
      orderBy: { createdAt: 'desc' }
    });
    res.json(transfers);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Devir talepleri alınamadı.' });
  }
};

export const respondTransfer = async (req, res) => {
  try {
    const transfer = await prisma.vehicleTransfer.findUnique({ where: { id: req.params.transferId } });
    if (!transfer || transfer.toTechnicianId !== req.user.id) {
      return res.status(404).json({ message: 'Devir talebi bulunamadı.' });
    }
    if (transfer.status !== 'PENDING') {
      return res.status(400).json({ message: 'Bu talep zaten yanıtlanmış.' });
    }

    const accept = req.body.accept === true;
    await prisma.$transaction(async (tx) => {
      await tx.vehicleTransfer.update({
        where: { id: transfer.id },
        data: { status: accept ? 'ACCEPTED' : 'REJECTED' }
      });
      if (accept) {
        await tx.vehicle.update({ where: { id: transfer.vehicleId }, data: { technicianId: req.user.id } });
      }
    });

    res.json({ message: accept ? 'Araç devralındı.' : 'Devir talebi reddedildi.' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'İşlem yapılamadı.' });
  }
};

// ---------------- MÜŞTERİ ----------------

// Müşteri sadece giriş yaptığı aracı görebilir
export const getCustomerVehicle = async (req, res) => {
  try {
    if (req.params.id !== req.user.vehicleId) {
      return res.status(403).json({ message: 'Bu araca erişim yetkiniz yok.' });
    }
    const vehicle = await prisma.vehicle.findUnique({
      where: { id: req.params.id },
      include: {
        technician: { select: { fullName: true } },
        usedParts: {
          include: { part: { select: { name: true, unitPrice: true } } },
          orderBy: { addedAt: 'asc' }
        }
      }
    });
    if (!vehicle) return res.status(404).json({ message: 'Araç bulunamadı!' });
    res.json(vehicle);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Araç bilgisi alınamadı.' });
  }
};
