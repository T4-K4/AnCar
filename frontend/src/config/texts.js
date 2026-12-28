// Uygulamadaki tüm metinler burada. Bir yazıyı değiştirmek için sadece bu dosyayı düzenle.

export const APP = {
  name: 'AnCar',
  managerTitle: 'AnCar Araç Servis Kontrolüne Hoş Geldiniz',
  managerBadge: 'Next-Gen Automotive Control Hub',
  managerHint: 'Farenin tekerleğini aşağı kaydırarak sistemi keşfedin',
  technicianTitle: 'Usta Paneli',
  customerTitle: 'AnCar Müşteri Takip Portalı',
  loading: 'Yükleniyor...',
  currency: '₺'
};

export const MENU = {
  register: 'ARAÇ KAYIT',
  garage: 'GARAJ',
  depot: 'DEPO',
  staff: 'PERSONEL',
  report: 'RAPOR',
  logout: 'ÇIKIŞ'
};

// Araç durumları: etiket ve renk (Tailwind sınıfları)
export const STATUS = {
  QUEUED: { label: 'Sırada', color: 'bg-slate-900 text-slate-300 border-slate-700' },
  IN_PROGRESS: { label: 'İşlemde', color: 'bg-amber-950/60 text-amber-300 border-amber-700' },
  ON_HOLD: { label: 'Parça Bekliyor', color: 'bg-rose-950/60 text-rose-300 border-rose-700' },
  READY_FOR_DELIVERY: { label: 'Teslime Hazır', color: 'bg-emerald-950/60 text-emerald-300 border-emerald-700' },
  DELIVERED: { label: 'Teslim Edildi', color: 'bg-cyan-950/60 text-cyan-300 border-cyan-800' }
};

// Ustanın bulunduğu duruma göre görebileceği butonlar
export const TECH_ACTIONS = {
  QUEUED: [{ to: 'IN_PROGRESS', label: 'İşe Başla' }],
  IN_PROGRESS: [
    { to: 'ON_HOLD', label: 'Parça Bekliyor' },
    { to: 'READY_FOR_DELIVERY', label: 'İş Bitti, Teslime Hazır' }
  ],
  ON_HOLD: [{ to: 'IN_PROGRESS', label: 'İşe Devam Et' }],
  READY_FOR_DELIVERY: [{ to: 'IN_PROGRESS', label: 'Tekrar İşleme Al' }]
};

// Müşterinin gördüğü ilerleme adımları
export const CUSTOMER_STEPS = [
  { key: 'QUEUED', label: 'Servis Sırasında' },
  { key: 'IN_PROGRESS', label: 'Usta Bakımında' },
  { key: 'READY_FOR_DELIVERY', label: 'Teslime Hazır' },
  { key: 'DELIVERED', label: 'Teslim Edildi' }
];

export const TEXT = {
  garageTitle: 'Servisteki Araçlar',
  searchVehicle: 'Plaka, marka veya model ara...',
  noVehicle: 'Kayıtlı veya filtreye uyan araç bulunamadı.',
  assignPlaceholder: 'Usta ata...',
  unassigned: 'Usta atanmadı',
  deliver: 'Teslim Et',
  complaint: 'Şikâyet',
  myVehicles: 'Üzerimdeki Araçlar',
  available: 'Boştaki Araçlar',
  claim: 'Üstlen',
  noMyVehicles: 'Şu an size atanmış araç yok.',
  selectVehicle: 'Çalışmak için soldan bir araç seçin.',
  note: 'Usta Notu',
  notePlaceholder: 'Yapılan işlemleri yazın...',
  labor: 'İşçilik Ücreti',
  save: 'Kaydet',
  saved: 'Kaydedildi',
  parts: 'Kullanılan Parçalar',
  partSearch: 'Parça adı veya kodu ara...',
  noParts: 'Henüz parça eklenmedi.',
  partsOnlyInProgress: 'Parça eklemek için aracı işleme alın.',
  total: 'Toplam',
  holdReason: 'Bekleme nedeni (örn. fren balatası siparişte)',
  transfer: 'Başka Ustaya Devret',
  customerNoteEmpty: 'Aracınız şu an incelenmektedir.',
  technician: 'Usta'
};
