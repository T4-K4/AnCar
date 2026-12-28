import prisma from '../config/db.js';
import { storedPath } from '../middleware/uploadMiddleware.js';

// 1. Yeni Depo Oluştur (Oto Deposu, Motor Deposu vb.)
export const createWarehouse = async (req, res) => {
  const { name } = req.body;
  try {
    const warehouse = await prisma.warehouse.create({
      data: { name }
    });
    res.status(201).json({ message: 'Depo başarıyla oluşturuldu.', warehouse });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Sunucu hatası.' });
  }
};

// 2. Tüm Depoları, Rafları ve Ürünleri Getir (Market Rafı Görünümü İçin)
export const getAllWarehousesWithShelves = async (req, res) => {
  try {
    const warehouses = await prisma.warehouse.findMany({
      include: {
        shelves: {
          include: {
            parts: true
          }
        }
      }
    });
    res.json(warehouses);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Sunucu hatası.' });
  }
};

// 3. Parça Ekle (Aynı araç modeliyse otomatik aynı rafa atar, yoksa yeni raf açar)
export const addPartToStock = async (req, res) => {
  try {
    const { warehouseId, name, vehicleType, partCode, quantity, unitPrice } = req.body;
    const photoUrl = storedPath(req.file);

    if (!warehouseId || !name || !vehicleType || !partCode) {
      return res.status(400).json({ message: 'Lütfen zorunlu alanları eksiksiz doldurun!' });
    }

    // Bu araç tipine ait raf var mı kontrol et, yoksa oluştur
    const cleanShelfName = vehicleType.trim();
    let shelf = await prisma.shelf.findFirst({
      where: {
        warehouseId,
        codeName: cleanShelfName
      }
    });

    if (!shelf) {
      shelf = await prisma.shelf.create({
        data: {
          codeName: cleanShelfName,
          warehouseId
        }
      });
    }

    // Parça kodunun benzersizliğini denetle
    const existingPart = await prisma.part.findUnique({
      where: { partCode }
    });

    if (existingPart) {
      return res.status(400).json({ message: 'Bu parça koduyla zaten kayıtlı bir ürün mevcut!' });
    }

    const part = await prisma.part.create({
      data: {
        partCode,
        name,
        vehicleType: cleanShelfName,
        quantity: parseInt(quantity) || 0,
        unitPrice: parseFloat(unitPrice) || 0.0,
        photoUrl,
        shelfId: shelf.id
      }
    });

    res.status(201).json({ message: 'Parça başarıyla rafa yerleştirildi.', part, shelf });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Sunucu hatası.' });
  }
};

// 4. Parça Ara (Ustanın araca parça eklerken stoktan hızlıca bulması için)
export const searchParts = async (req, res) => {
  const { q } = req.query;
  try {
    const parts = await prisma.part.findMany({
      where: {
        OR: [
          { name: { contains: q || '' } },
          { partCode: { contains: q || '' } },
          { vehicleType: { contains: q || '' } }
        ],
        quantity: { gt: 0 } // Stokta olanlar
      }
    });
    res.json(parts);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Sunucu hatası.' });
  }
};

// Depo Adı Güncelleme
export const updateWarehouse = async (req, res) => {
  try {
    const { id } = req.params;
    const { name } = req.body;
    const updated = await prisma.warehouse.update({
      where: { id },
      data: { name }
    });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: 'Depo güncellenemedi.' });
  }
};

// Depo ve Bağlı Rafları Silme
export const deleteWarehouse = async (req, res) => {
  try {
    const { id } = req.params;
    // Prisma cascade delete yoksa önce bağlı parçaları ve rafları temizleriz
    const shelves = await prisma.shelf.findMany({ where: { warehouseId: id } });
    const shelfIds = shelves.map(s => s.id);

    await prisma.part.deleteMany({ where: { shelfId: { in: shelfIds } } });
    await prisma.shelf.deleteMany({ where: { warehouseId: id } });
    await prisma.warehouse.delete({ where: { id } });

    res.json({ message: 'Depo ve içeriği başarıyla silindi.' });
  } catch (err) {
    res.status(500).json({ message: 'Depo silinirken hata oluştu.' });
  }
};

// Parça Güncelleme
export const updatePart = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, vehicleType, quantity, unitPrice } = req.body;
    
    const updateData = {
      name,
      vehicleType,
      quantity: parseInt(quantity) || 0,
      unitPrice: parseFloat(unitPrice) || 0
    };

    if (req.file) {
      updateData.photoUrl = storedPath(req.file);
    }

    const updated = await prisma.part.update({
      where: { id },
      data: updateData
    });

    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: 'Parça güncellenemedi.' });
  }
};

// Parça Silme
export const deletePart = async (req, res) => {
  try {
    const { id } = req.params;
    const usedCount = await prisma.usedPart.count({ where: { partId: id } });
    if (usedCount > 0) {
      return res.status(400).json({ message: 'Bu parça araçlarda kullanıldığı için silinemez. Stok adedini 0 yapabilirsiniz.' });
    }
    await prisma.part.delete({ where: { id } });
    res.json({ message: 'Parça başarıyla depodan silindi.' });
  } catch (err) {
    res.status(500).json({ message: 'Parça silinemedi.' });
  }
};