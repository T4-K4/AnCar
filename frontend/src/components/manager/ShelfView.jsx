import React, { useState, useEffect, useMemo } from 'react';
import axiosClient from '../../api/axiosClient';
import { uploadUrl } from '../../config/env';
import { 
  Warehouse, 
  Layers, 
  Plus, 
  Search, 
  Filter, 
  ChevronDown, 
  ChevronRight, 
  Trash2, 
  Edit3, 
  X, 
  AlertCircle 
} from 'lucide-react';

// FOTOĞRAF URL ÇÖZÜMLEME
const resolvePhotoUrl = (photoUrl) => {
  if (!photoUrl) return 'https://images.unsplash.com/photo-1486006920555-c77dce18193b?auto=format&fit=crop&w=600&q=80';
  if (photoUrl.startsWith('http')) return photoUrl;
  return uploadUrl(photoUrl);
};

// Yıl Listesi (Günümüzden 1995'e kadar)
const YEARS = Array.from({ length: 32 }, (_, i) => String(2026 - i));

// BAĞIMSIZ PARÇA KARTI BİLEŞENİ
const PartCard = ({ part, onSelect }) => {
  return (
    <div 
      onClick={() => onSelect(part)}
      className="bg-[#0b101c] border border-slate-800/90 hover:border-amber-400/60 rounded-2xl overflow-hidden flex flex-col group cursor-pointer transition-all duration-200 shadow-lg hover:shadow-2xl"
    >
      <div className="w-full h-44 bg-slate-900 relative overflow-hidden flex items-center justify-center">
        <img
          src={resolvePhotoUrl(part.photoUrl)}
          alt={part.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          onError={(e) => {
            e.target.src = 'https://images.unsplash.com/photo-1486006920555-c77dce18193b?auto=format&fit=crop&w=600&q=80';
          }}
        />
        <span className="absolute top-2 left-2 px-2.5 py-1 bg-black/85 backdrop-blur-md rounded-lg text-[10px] font-mono text-cyan-300 border border-cyan-500/30">
          {part.warehouseName || 'Depo'} / {part.shelfName || 'Raf'}
        </span>
        <span className="absolute bottom-2 right-2 px-2 py-0.5 bg-black/85 backdrop-blur-md rounded text-[10px] font-mono text-amber-400 border border-amber-400/20 font-bold">
          {part.partCode}
        </span>
      </div>

      <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
        <div>
          <h4 className="font-bold text-white text-sm line-clamp-1 group-hover:text-amber-400 transition-colors">
            {part.name}
          </h4>
          <span className="text-[11px] font-mono text-slate-400 block mt-0.5">
            {part.vehicleType || 'Standart Parça'}
          </span>
        </div>

        <div className="flex justify-between items-center pt-2 border-t border-slate-800/80">
          <div>
            <span className="text-[10px] text-slate-400 block font-mono">Stok:</span>
            <span className={`text-sm font-black font-mono ${part.quantity <= 3 ? 'text-rose-400' : 'text-emerald-400'}`}>
              {part.quantity} Adet
            </span>
          </div>
          <div className="text-right">
            <span className="text-[10px] text-slate-400 block font-mono">Birim Fiyat:</span>
            <span className="text-sm font-black font-mono text-white">
              {(part.unitPrice || 0).toLocaleString('tr-TR')} ₺
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export const ShelfView = () => {
  const [warehouses, setWarehouses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [expandedWarehouseId, setExpandedWarehouseId] = useState(null);

  // Arama & Filtreleme
  const [searchTerm, setSearchTerm] = useState('');
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [filterType, setFilterType] = useState('ALL');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');

  // Modallar
  const [isAddPartOpen, setIsAddPartOpen] = useState(false);
  const [isAddWarehouseOpen, setIsAddWarehouseOpen] = useState(false);
  const [editingWarehouse, setEditingWarehouse] = useState(null);
  const [editingPart, setEditingPart] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  // Form State
  const [warehouseName, setWarehouseName] = useState('');
  const [partForm, setPartForm] = useState({
    warehouseId: '',
    name: '',
    category: 'Otomobil', // 'Otomobil' | 'Motosiklet'
    model: '',
    year: '2024',
    partCode: '',
    quantity: 1,
    unitPrice: '',
    photo: null
  });
  const [previewUrl, setPreviewUrl] = useState(null);

  const fetchWarehouses = async () => {
    setLoading(true);
    try {
      const res = await axiosClient.get('/stock/warehouses');
      const list = Array.isArray(res.data) ? res.data : [];
      setWarehouses(list);
      if (list.length > 0 && !expandedWarehouseId) {
        setExpandedWarehouseId(list[0].id);
      }
    } catch (err) {
      console.error('Depolar getirilemedi:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWarehouses();
  }, []);

  const allParts = useMemo(() => {
    return warehouses.flatMap(w => 
      (w.shelves || []).flatMap(s => 
        (s.parts || []).map(p => ({
          ...p,
          warehouseId: w.id,
          warehouseName: w.name,
          shelfName: s.codeName
        }))
      )
    );
  }, [warehouses]);

  // Arama ve Filtreleme Mantığı
  const filteredParts = useMemo(() => {
    return allParts.filter(part => {
      const vType = (part.vehicleType || '').toLowerCase();
      const matchesSearch = part.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            part.partCode?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            vType.includes(searchTerm.toLowerCase());

      const matchesType = filterType === 'ALL' ? true :
        filterType === 'MOTO' ? (vType.includes('moto') || vType.includes('motosiklet')) :
        (!vType.includes('moto') && !vType.includes('motosiklet'));

      const price = Number(part.unitPrice) || 0;
      const matchesMin = minPrice === '' || price >= Number(minPrice);
      const matchesMax = maxPrice === '' || price <= Number(maxPrice);

      return matchesSearch && matchesType && matchesMin && matchesMax;
    });
  }, [allParts, searchTerm, filterType, minPrice, maxPrice]);

  // Depo Kaydetme
  const handleSaveWarehouse = async (e) => {
    e.preventDefault();
    try {
      if (editingWarehouse) {
        await axiosClient.put(`/stock/warehouses/${editingWarehouse.id}`, { name: warehouseName.trim() });
      } else {
        await axiosClient.post('/stock/warehouses', { name: warehouseName.trim() });
      }
      setWarehouseName('');
      setEditingWarehouse(null);
      setIsAddWarehouseOpen(false);
      fetchWarehouses();
    } catch (err) {
      alert('Depo işlemi başarısız: ' + (err.response?.data?.message || err.message));
    }
  };

  // Depo Silme
  const handleDeleteWarehouse = async (wId) => {
    if (!window.confirm('Bu depoyu ve içindeki tüm rafları silmek istediğinize emin misiniz?')) return;
    try {
      await axiosClient.delete(`/stock/warehouses/${wId}`);
      fetchWarehouses();
    } catch (err) {
      alert('Depo silinemedi: ' + (err.response?.data?.message || err.message));
    }
  };

  // Yeni Parça Ekleme
  const handleAddPartSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    const trimmedCode = partForm.partCode.trim();
    // Duplicate kontrolü
    const existing = allParts.find(p => p.partCode?.toLowerCase() === trimmedCode.toLowerCase());
    if (existing) {
      alert(`"${trimmedCode}" kodlu ürün (${existing.name}) zaten kayıtlı! Otomatik olarak mevcut ürünün düzenleme ekranı açılıyor.`);
      setIsAddPartOpen(false);
      setEditingPart(existing);
      return;
    }

    // vehicleType içine hem kategori, hem model hem de yılı paketliyoruz
    const combinedVehicleType = `${partForm.category} - ${partForm.model.trim()} (${partForm.year})`;

    try {
      const data = new FormData();
      data.append('warehouseId', partForm.warehouseId);
      data.append('name', partForm.name.trim());
      data.append('vehicleType', combinedVehicleType);
      data.append('partCode', trimmedCode);
      data.append('quantity', String(Number(partForm.quantity) || 1));
      data.append('unitPrice', String(Number(partForm.unitPrice) || 0));

      if (partForm.photo) {
        data.append('photo', partForm.photo);
      }

      await axiosClient.post('/stock/parts', data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      setIsAddPartOpen(false);
      setPartForm({
        warehouseId: warehouses[0]?.id || '',
        name: '',
        category: 'Otomobil',
        model: '',
        year: '2024',
        partCode: '',
        quantity: 1,
        unitPrice: '',
        photo: null
      });
      setPreviewUrl(null);
      fetchWarehouses();
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Ürün eklenemedi.');
    }
  };

  // Parça Güncelleme
  const handleUpdatePartSubmit = async (e) => {
    e.preventDefault();
    try {
      const data = new FormData();
      data.append('name', editingPart.name);
      data.append('vehicleType', editingPart.vehicleType || 'Otomobil');
      data.append('quantity', String(Number(editingPart.quantity) || 0));
      data.append('unitPrice', String(Number(editingPart.unitPrice) || 0));
      if (editingPart.newPhoto) {
        data.append('photo', editingPart.newPhoto);
      }

      await axiosClient.put(`/stock/parts/${editingPart.id}`, data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      setEditingPart(null);
      fetchWarehouses();
    } catch (err) {
      alert('Güncelleme başarısız: ' + (err.response?.data?.message || err.message));
    }
  };

  // Parça Silme
  const handleDeletePart = async (partId) => {
    if (!window.confirm('Bu parçayı depodan kalıcı olarak silmek istiyor musunuz?')) return;
    try {
      await axiosClient.delete(`/stock/parts/${partId}`);
      setEditingPart(null);
      fetchWarehouses();
    } catch (err) {
      alert('Parça silinemedi: ' + (err.response?.data?.message || err.message));
    }
  };

  return (
    <div className="space-y-6 select-none">
      
      {/* 1. ÜST PANEL & BUTONLAR */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-[#0b101c] p-5 rounded-3xl border border-slate-800 shadow-xl">
        <div>
          <span className="text-xs font-mono text-amber-400 uppercase tracking-widest font-black block mb-1">
            DEPO & RAF YÖNETİMİ
          </span>
          <h3 className="text-xl font-black text-white">
            Toplam {allParts.length} Kalem Parça ({warehouses.length} Depo Alanı)
          </h3>
        </div>

        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => {
              setEditingWarehouse(null);
              setWarehouseName('');
              setIsAddWarehouseOpen(true);
            }}
            className="flex items-center gap-2 px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold rounded-2xl text-xs uppercase tracking-wider transition-all border border-slate-700 cursor-pointer"
          >
            <Warehouse className="w-4 h-4 text-cyan-400" />
            <span>+ Yeni Depo Aç</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setPartForm(prev => ({ 
                ...prev, 
                warehouseId: warehouses[0]?.id || '',
                partCode: 'PRT-' + Math.floor(100000 + Math.random() * 900000) 
              }));
              setIsAddPartOpen(true);
            }}
            className="flex items-center gap-2 px-5 py-2.5 bg-amber-500 hover:bg-amber-400 text-black font-black rounded-2xl text-xs uppercase tracking-wider transition-all shadow-[0_0_20px_rgba(245,158,11,0.3)] cursor-pointer"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span>+ Yeni Parça Ekle</span>
          </button>
        </div>
      </div>

      {/* 2. ARAMA VE FİLTRELEME ÇUBUĞU */}
      <div className="bg-[#0b101c] p-4 rounded-3xl border border-slate-800 space-y-3">
        <div className="flex gap-3 items-center">
          <div className="flex-1 relative">
            <Search className="w-5 h-5 absolute left-4 top-3 text-slate-500" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Ürün adı, OEM parça kodu veya araç modeli ile hızlı ara..."
              className="w-full bg-slate-900/90 border border-slate-700/80 rounded-2xl pl-12 pr-4 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none focus:border-amber-400/80 transition-all font-mono"
            />
            {searchTerm && (
              <button onClick={() => setSearchTerm('')} className="absolute right-4 top-3 text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => setIsFilterOpen(!isFilterOpen)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl font-bold text-xs uppercase tracking-wider transition-all border cursor-pointer ${
              isFilterOpen || filterType !== 'ALL' || minPrice || maxPrice 
                ? 'bg-amber-500/20 text-amber-400 border-amber-500/50' 
                : 'bg-slate-900 text-slate-300 border-slate-700 hover:bg-slate-800'
            }`}
          >
            <Filter className="w-4 h-4" />
            <span>Filtrele</span>
          </button>
        </div>

        {isFilterOpen && (
          <div className="pt-3 border-t border-slate-800/80 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div>
              <label className="text-slate-400 block mb-1 font-semibold">Araç Tipi</label>
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white outline-none focus:border-amber-400"
              >
                <option value="ALL">Tüm Araç Tipleri</option>
                <option value="CAR">Sadece Otomobil Parçaları</option>
                <option value="MOTO">Sadece Motosiklet Parçaları</option>
              </select>
            </div>

            <div>
              <label className="text-slate-400 block mb-1 font-semibold">Min Fiyat (₺)</label>
              <input
                type="number"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
                placeholder="Örn: 200"
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white outline-none focus:border-amber-400 font-mono"
              />
            </div>

            <div>
              <label className="text-slate-400 block mb-1 font-semibold">Max Fiyat (₺)</label>
              <input
                type="number"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                placeholder="Örn: 5000"
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white outline-none focus:border-amber-400 font-mono"
              />
            </div>
          </div>
        )}
      </div>

      {/* 3. ARAMA SONUÇLARI VEYA NORMAL LİSTE */}
      {searchTerm || filterType !== 'ALL' || minPrice || maxPrice ? (
        <div className="space-y-4">
          <div className="flex justify-between items-center text-xs font-mono text-slate-400 px-2">
            <span>Filtrelenen Sonuçlar ({filteredParts.length} Parça Bulundu)</span>
            <button onClick={() => { setSearchTerm(''); setFilterType('ALL'); setMinPrice(''); setMaxPrice(''); }} className="text-amber-400 hover:underline">
              Filtreleri Temizle
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filteredParts.map(part => (
              <PartCard key={part.id} part={part} onSelect={setEditingPart} />
            ))}
          </div>
        </div>
      ) : (
        /* NORMAL GÖRÜNÜM: DEPO KARTLARI VE RAFLAR */
        <div className="space-y-5">
          {warehouses.map((wh) => {
            const isExpanded = expandedWarehouseId === wh.id;
            const whParts = (wh.shelves || []).flatMap(s => (s.parts || []).map(p => ({
              ...p,
              warehouseId: wh.id,
              warehouseName: wh.name,
              shelfName: s.codeName
            })));

            return (
              <div 
                key={wh.id} 
                className="bg-[#0b101c] border border-slate-800 rounded-3xl overflow-hidden transition-all shadow-xl"
              >
                <div 
                  onClick={() => setExpandedWarehouseId(isExpanded ? null : wh.id)}
                  className="flex items-center justify-between p-5 cursor-pointer hover:bg-slate-900/60 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-cyan-950/60 border border-cyan-800/50 flex items-center justify-center text-cyan-400 shadow-lg">
                      <Warehouse className="w-6 h-6" />
                    </div>
                    <div>
                      <h4 className="text-lg font-black text-white flex items-center gap-2">
                        {wh.name}
                        <span className="text-xs font-mono px-2 py-0.5 rounded-lg bg-slate-800 text-slate-400 border border-slate-700">
                          {(wh.shelves || []).length} Raf
                        </span>
                      </h4>
                      <p className="text-xs text-slate-400 font-mono mt-0.5">
                        Kayıtlı Parça: <strong className="text-amber-400">{whParts.length} Adet</strong>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                    <button
                      type="button"
                      title="Depo Adını Düzenle"
                      onClick={() => {
                        setEditingWarehouse(wh);
                        setWarehouseName(wh.name);
                        setIsAddWarehouseOpen(true);
                      }}
                      className="p-2 rounded-xl bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700 transition-all cursor-pointer"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      title="Depoyu Sil"
                      onClick={() => handleDeleteWarehouse(wh.id)}
                      className="p-2 rounded-xl bg-rose-950/60 text-rose-400 hover:text-rose-200 hover:bg-rose-900 transition-all border border-rose-900/40 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                    <div className="p-2 text-slate-400">
                      {isExpanded ? <ChevronDown className="w-5 h-5" /> : <ChevronRight className="w-5 h-5" />}
                    </div>
                  </div>
                </div>

                {isExpanded && (
                  <div className="p-5 pt-0 border-t border-slate-800/80 bg-slate-950/40 space-y-6">
                    {(wh.shelves || []).length === 0 ? (
                      <div className="py-8 text-center text-slate-500 text-xs font-mono">
                        Bu depoda henüz tanımlı raf ve parça bulunmuyor. "Yeni Parça Ekle" butonuyla ekleme yapabilirsiniz.
                      </div>
                    ) : (
                      (wh.shelves || []).map((shelf) => (
                        <div key={shelf.id} className="space-y-3">
                          <div className="flex items-center gap-2 text-xs font-mono text-cyan-300 uppercase tracking-widest font-bold">
                            <Layers className="w-4 h-4 text-cyan-400" />
                            <span>RAF: {shelf.codeName}</span>
                            <span className="text-slate-500">({(shelf.parts || []).length} Parça)</span>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                            {(shelf.parts || []).map(p => (
                              <PartCard 
                                key={p.id} 
                                part={{
                                  ...p,
                                  warehouseId: wh.id,
                                  warehouseName: wh.name,
                                  shelfName: shelf.codeName
                                }} 
                                onSelect={setEditingPart} 
                              />
                            ))}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* 4. PARÇA GÜNCELLEME & SİLME MODALI */}
      {editingPart && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0b101c] border-2 border-slate-700 w-full max-w-lg rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <div>
                <span className="text-[10px] font-mono text-amber-400 font-bold uppercase tracking-widest">Ürün Detayı & Düzenleme</span>
                <h3 className="text-lg font-black text-white">{editingPart.name}</h3>
              </div>
              <button onClick={() => setEditingPart(null)} className="p-1 text-slate-400 hover:text-white cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUpdatePartSubmit} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-slate-400 block mb-1">Parça Adı</label>
                  <input
                    type="text"
                    required
                    value={editingPart.name}
                    onChange={(e) => setEditingPart({ ...editingPart, name: e.target.value })}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">OEM Parça Kodu (Sabit)</label>
                  <input
                    type="text"
                    disabled
                    value={editingPart.partCode}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-500 font-mono cursor-not-allowed"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-slate-400 block mb-1">Uyumlu Araç Bilgisi</label>
                  <input
                    type="text"
                    value={editingPart.vehicleType || ''}
                    onChange={(e) => setEditingPart({ ...editingPart, vehicleType: e.target.value })}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">Stok Adedi</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={editingPart.quantity}
                    onChange={(e) => setEditingPart({ ...editingPart, quantity: e.target.value })}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white outline-none focus:border-amber-400 font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">Birim Fiyat (₺)</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={editingPart.unitPrice}
                    onChange={(e) => setEditingPart({ ...editingPart, unitPrice: e.target.value })}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white outline-none focus:border-amber-400 font-mono font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Yeni Fotoğraf Yükle (Değiştirmek için)</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    if (e.target.files[0]) {
                      setEditingPart({ ...editingPart, newPhoto: e.target.files[0] });
                    }
                  }}
                  className="w-full text-slate-400 file:mr-3 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-slate-800 file:text-amber-400 hover:file:bg-slate-700 cursor-pointer"
                />
              </div>

              <div className="flex gap-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => handleDeletePart(editingPart.id)}
                  className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-rose-950/80 hover:bg-rose-900 text-rose-300 font-bold border border-rose-800 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Ürünü Sil</span>
                </button>
                <button
                  type="button"
                  onClick={() => setEditingPart(null)}
                  className="flex-1 py-2.5 rounded-xl bg-slate-800 text-slate-300 font-bold hover:bg-slate-700 cursor-pointer"
                >
                  Vazgeç
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-black cursor-pointer"
                >
                  Değişiklikleri Kaydet
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 5. YENİ PARÇA EKLEME MODALI (GÜNCELLENEN ALANLAR BURADA) */}
      {isAddPartOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0b101c] border-2 border-slate-700 w-full max-w-lg rounded-3xl p-6 sm:p-7 shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <h3 className="text-lg font-black text-white">Depoya Yeni Parça Girişi</h3>
              <button onClick={() => setIsAddPartOpen(false)} className="text-slate-400 hover:text-white cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            {errorMsg && (
              <div className="p-3 bg-rose-950/80 border border-rose-800 rounded-xl text-rose-300 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleAddPartSubmit} className="space-y-3.5 text-xs">
              
              {/* 1. DEPO SEÇİMİ */}
              <div>
                <label className="text-slate-400 block mb-1">Depo Seçimi</label>
                <select
                  value={partForm.warehouseId}
                  onChange={(e) => setPartForm({ ...partForm, warehouseId: e.target.value })}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white outline-none focus:border-amber-400"
                  required
                >
                  {warehouses.map(w => (
                    <option key={w.id} value={w.id}>{w.name}</option>
                  ))}
                </select>
              </div>

              {/* 2. PARÇA ADI */}
              <div>
                <label className="text-slate-400 block mb-1">Parça Adı</label>
                <input
                  type="text"
                  required
                  value={partForm.name}
                  onChange={(e) => setPartForm({ ...partForm, name: e.target.value })}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white outline-none focus:border-amber-400"
                  placeholder="Örn: Brembo Ön Fren Balatası"
                />
              </div>

              {/* 3. ARAÇ TİPİ (2 SEÇENEK: OTOMOBİL / MOTOSİKLET) */}
              <div>
                <label className="text-slate-400 block mb-1">Araç Tipi</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setPartForm({ ...partForm, category: 'Otomobil' })}
                    className={`py-2 rounded-xl font-bold uppercase tracking-wider text-xs border transition-all cursor-pointer ${
                      partForm.category === 'Otomobil'
                        ? 'bg-amber-500/20 text-amber-400 border-amber-500/80'
                        : 'bg-slate-900 text-slate-400 border-slate-800 hover:bg-slate-800'
                    }`}
                  >
                    🚗 Araç (Otomobil)
                  </button>
                  <button
                    type="button"
                    onClick={() => setPartForm({ ...partForm, category: 'Motosiklet' })}
                    className={`py-2 rounded-xl font-bold uppercase tracking-wider text-xs border transition-all cursor-pointer ${
                      partForm.category === 'Motosiklet'
                        ? 'bg-amber-500/20 text-amber-400 border-amber-500/80'
                        : 'bg-slate-900 text-slate-400 border-slate-800 hover:bg-slate-800'
                    }`}
                  >
                    🏍️ Motosiklet
                  </button>
                </div>
              </div>

              {/* 4. UYUMLU ARAÇ MODELİ VE MODEL YILI */}
              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2">
                  <label className="text-slate-400 block mb-1">Uyumlu Araç Modeli</label>
                  <input
                    type="text"
                    required
                    value={partForm.model}
                    onChange={(e) => setPartForm({ ...partForm, model: e.target.value })}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white outline-none focus:border-amber-400"
                    placeholder="Örn: Honda Civic, MT-25, Golf 7"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">Model Yılı</label>
                  <select
                    value={partForm.year}
                    onChange={(e) => setPartForm({ ...partForm, year: e.target.value })}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white outline-none focus:border-amber-400 font-mono"
                  >
                    {YEARS.map(y => (
                      <option key={y} value={y}>{y}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* 5. PARÇA KODU (OEM), ADET VE BİRİM FİYAT */}
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-slate-400 block mb-1">Parça Kodu (OEM)</label>
                  <input
                    type="text"
                    required
                    value={partForm.partCode}
                    onChange={(e) => setPartForm({ ...partForm, partCode: e.target.value })}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white outline-none focus:border-amber-400 font-mono"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">Adet</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={partForm.quantity}
                    onChange={(e) => setPartForm({ ...partForm, quantity: e.target.value })}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white outline-none focus:border-amber-400 font-mono"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">Birim Fiyat (₺)</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={partForm.unitPrice}
                    onChange={(e) => setPartForm({ ...partForm, unitPrice: e.target.value })}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white outline-none focus:border-amber-400 font-mono"
                    placeholder="1250"
                  />
                </div>
              </div>

              {/* 6. FOTOĞRAF YÜKLEME */}
              <div>
                <label className="text-slate-400 block mb-1">Parça Görseli / Fotoğrafı</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files[0];
                    if (file) {
                      setPartForm(prev => ({ ...prev, photo: file }));
                      setPreviewUrl(URL.createObjectURL(file));
                    }
                  }}
                  className="w-full text-slate-400 file:mr-3 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-slate-800 file:text-amber-400 hover:file:bg-slate-700 cursor-pointer"
                />
                {previewUrl && (
                  <div className="mt-2 w-20 h-20 rounded-xl overflow-hidden border border-slate-700">
                    <img src={previewUrl} alt="Önizleme" className="w-full h-full object-cover" />
                  </div>
                )}
              </div>

              <div className="flex gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsAddPartOpen(false)}
                  className="flex-1 py-2.5 rounded-xl bg-slate-800 text-slate-300 font-bold cursor-pointer"
                >
                  İptal
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-black cursor-pointer shadow-lg"
                >
                  Kaydet
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 6. DEPO OLUŞTURMA / DÜZENLEME MODALI */}
      {isAddWarehouseOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0b101c] border-2 border-slate-700 w-full max-w-sm rounded-3xl p-6 shadow-2xl space-y-4">
            <h3 className="text-lg font-black text-white">
              {editingWarehouse ? 'Depo Adını Güncelle' : 'Yeni Depo Alanı Aç'}
            </h3>
            <form onSubmit={handleSaveWarehouse} className="space-y-4 text-xs">
              <div>
                <label className="text-slate-400 block mb-1">Depo İsmi</label>
                <input
                  type="text"
                  required
                  value={warehouseName}
                  onChange={(e) => setWarehouseName(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-white outline-none focus:border-amber-400"
                  placeholder="Örn: Kaporta Deposu, Şube 2"
                />
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddWarehouseOpen(false)}
                  className="flex-1 py-2 rounded-xl bg-slate-800 text-slate-300 font-bold cursor-pointer"
                >
                  İptal
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-black cursor-pointer"
                >
                  {editingWarehouse ? 'Güncelle' : 'Oluştur'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};