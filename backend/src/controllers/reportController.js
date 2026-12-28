import prisma from '../config/db.js';

const tl = (n) => `${Number(n || 0).toLocaleString('tr-TR')} ₺`;

// Müdür panelindeki rapor çarkı için özet veriler
export const getWheelReport = async (req, res) => {
  try {
    const [vehicles, parts, technicians, usedParts] = await Promise.all([
      prisma.vehicle.findMany(),
      prisma.part.findMany(),
      prisma.user.findMany({ where: { role: 'TECHNICIAN', isActive: true } }),
      prisma.usedPart.findMany()
    ]);

    // En çok kullanılan 5 parça (kullanım adedine göre)
    const usageByPart = {};
    usedParts.forEach((u) => {
      usageByPart[u.partId] = (usageByPart[u.partId] || 0) + u.quantity;
    });
    const topParts = parts
      .map((p) => ({ ...p, used: usageByPart[p.id] || 0 }))
      .sort((a, b) => b.used - a.used)
      .slice(0, 5)
      .map((p, idx) => ({
        name: `${idx + 1}. ${p.name}`,
        count: `${p.used} kullanım / ${p.quantity} stok`,
        total: tl(p.unitPrice)
      }));

    // Ustalar: tamamladıkları araç sayısına göre sıralı
    const doneStatuses = ['READY_FOR_DELIVERY', 'DELIVERED'];
    const staffList = technicians
      .map((t) => ({
        fullName: t.fullName,
        done: vehicles.filter((v) => v.technicianId === t.id && doneStatuses.includes(v.status)).length,
        active: vehicles.filter((v) => v.technicianId === t.id && !doneStatuses.includes(v.status)).length
      }))
      .sort((a, b) => b.done - a.done);

    // Marka / model dağılımı
    const brandMap = {};
    vehicles.forEach((v) => {
      const key = `${v.brand} ${v.model}`.trim();
      brandMap[key] = (brandMap[key] || 0) + 1;
    });
    const topBrands = Object.entries(brandMap)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4)
      .map(([name, count], idx) => ({
        name: `${idx + 1}. ${name}`,
        count: `${count} Araç`,
        total: `%${Math.round((count / vehicles.length) * 100)}`
      }));

    // Mali durum: totalPrice = parça + işçilik
    // Parça alış maliyeti sistemde tutulmadığı için net kazanç olarak işçilik geliri gösterilir
    const gross = vehicles.reduce((sum, v) => sum + (v.totalPrice || 0), 0);
    const labor = vehicles.reduce((sum, v) => sum + (v.laborPrice || 0), 0);
    const partsTotal = gross - labor;

    res.json({
      success: true,
      topParts: topParts.length ? topParts : [{ name: 'Kayıtlı parça yok', count: '-', total: '0 ₺' }],
      topTechnician: {
        title: staffList[0]?.fullName || 'Usta Atanmadı',
        sub: 'En çok araç teslim eden usta',
        list: staffList.length
          ? staffList.map((s) => ({ name: s.fullName, count: `${s.active} işlemde`, total: `${s.done} tamamlandı` }))
          : [{ name: 'Usta kaydı yok', count: '-', total: '-' }]
      },
      topBrands: topBrands.length ? topBrands : [{ name: 'Kayıtlı araç yok', count: '-', total: '-' }],
      finance: {
        gross,
        net: labor,
        labor,
        parts: partsTotal
      },
      statusSummary: {
        queued: vehicles.filter((v) => v.status === 'QUEUED').length,
        inProgress: vehicles.filter((v) => v.status === 'IN_PROGRESS' || v.status === 'ON_HOLD').length,
        completed: vehicles.filter((v) => doneStatuses.includes(v.status)).length
      }
    });
  } catch (error) {
    console.error('getWheelReport error:', error);
    res.status(500).json({ success: false, message: 'Rapor hesaplanamadı.' });
  }
};

export const getManagerAnalytics = (req, res) => getWheelReport(req, res);

// Giriş yapmış ustanın kendi araç sayıları
export const getTechnicianAnalytics = async (req, res) => {
  try {
    const vehicles = await prisma.vehicle.findMany({ where: { technicianId: req.user.id } });
    const count = (s) => vehicles.filter((v) => v.status === s).length;
    res.json({
      success: true,
      total: vehicles.length,
      queued: count('QUEUED'),
      inProgress: count('IN_PROGRESS'),
      onHold: count('ON_HOLD'),
      ready: count('READY_FOR_DELIVERY'),
      delivered: count('DELIVERED')
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Sunucu hatası.' });
  }
};
