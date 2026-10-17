import prisma from '../config/db.js';

export const getAllVehicles = async (req, res) => {
  try {
    const vehicles = await prisma.vehicle.findMany({
      orderBy: { createdAt: 'desc' }
    });
    res.json(vehicles);
  } catch (error) {
    res.status(500).json({ message: 'Araçlar listelenirken hata oluştu: ' + error.message });
  }
};

export const getVehicleById = async (req, res) => {
  try {
    const { id } = req.params;
    const vehicle = await prisma.vehicle.findUnique({
      where: { id }
    });

    if (!vehicle) {
      return res.status(404).json({ message: 'Araç bulunamadı!' });
    }

    res.json(vehicle);
  } catch (error) {
    res.status(500).json({ message: 'Araç bilgisi alınamadı: ' + error.message });
  }
};

export const registerVehicle = async (req, res) => {
  try {
    const {
      plate,
      brand,
      model,
      km,
      customerTc,
      customerPhone,
      customerComplaint
    } = req.body;

    const files = req.files || {};
    const photoFront = files.photoFront ? files.photoFront[0].filename : '';
    const photoBack = files.photoBack ? files.photoBack[0].filename : '';
    const photoRight = files.photoRight ? files.photoRight[0].filename : '';
    const photoLeft = files.photoLeft ? files.photoLeft[0].filename : '';

    const cleanPlate = (plate || '').replace(/\s+/g, '').toUpperCase();

    const existing = await prisma.vehicle.findUnique({
      where: { plate: cleanPlate }
    });

    if (existing) {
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
    res.status(500).json({ message: 'Araç kaydedilemedi: ' + error.message });
  }
};