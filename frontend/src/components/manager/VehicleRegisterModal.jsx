import React, { useState } from 'react';
import axiosClient from '../../api/axiosClient';
import { X, Upload, CheckCircle2, AlertTriangle, CarFront, ShieldAlert } from 'lucide-react';

export const VehicleRegisterModal = ({ isOpen, onClose, onRegistered }) => {
  if (!isOpen) return null;

  const [formData, setFormData] = useState({
    brand: '',
    model: '',
    km: '',
    customerTc: '',
    customerPhone: '',
    plate: '',
    customerComplaint: '',
  });

  const [files, setFiles] = useState({
    photoFront: null,
    photoBack: null,
    photoRight: null,
    photoLeft: null,
  });

  const [previews, setPreviews] = useState({
    photoFront: '',
    photoBack: '',
    photoRight: '',
    photoLeft: '',
  });

  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleFileChange = (field, e) => {
    const file = e.target.files[0];
    if (file) {
      setFiles((prev) => ({ ...prev, [field]: file }));
      setPreviews((prev) => ({ ...prev, [field]: URL.createObjectURL(file) }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    // Plaka ve TC doğrulama kontrolleri
    if (formData.customerTc.length !== 11) {
      setErrorMsg('TC Kimlik Numarası 11 haneli olmalıdır!');
      return;
    }

    if (!files.photoFront || !files.photoBack || !files.photoRight || !files.photoLeft) {
      setErrorMsg('Lütfen aracın 4 farklı açıdan çekilmiş tüm fotoğraflarını yükleyin!');
      return;
    }

    setSubmitting(true);
    const data = new FormData();
    Object.keys(formData).forEach((key) => data.append(key, formData[key]));
    Object.keys(files).forEach((key) => data.append(key, files[key]));

    try {
      await axiosClient.post('/vehicles/register', data, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      setSuccessMsg(`Araç (${formData.plate.toUpperCase()}) başarıyla servise kabul edildi. Müşteri TC & Plaka ile giriş yapabilir.`);
      
      // Formu sıfırla
      setFormData({
        brand: '',
        model: '',
        km: '',
        customerTc: '',
        customerPhone: '',
        plate: '',
        customerComplaint: '',
      });
      setFiles({ photoFront: null, photoBack: null, photoRight: null, photoLeft: null });
      setPreviews({ photoFront: '', photoBack: '', photoRight: '', photoLeft: '' });

      if (onRegistered) onRegistered();
      setTimeout(() => {
        setSuccessMsg('');
        onClose();
      }, 2500);
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Araç kaydedilirken bir hata oluştu.');
    } finally {
      setSubmitting(false);
    }
  };

  // Sembolik Çizim Kutuları
  const photoSlots = [
    { key: 'photoFront', label: 'Ön Cephe (Plaka Görünür)', sub: '▲ Ön Izgara / Plaka' },
    { key: 'photoBack', label: 'Arka Cephe (Plaka Görünür)', sub: '▼ Bagaj / Egzoz' },
    { key: 'photoRight', label: 'Sağ Yan Cephe', sub: '► Sağ Kapılar & Çamurluk' },
    { key: 'photoLeft', label: 'Sol Yan Cephe', sub: '◄ Sol Kapılar & Çamurluk' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm overflow-y-auto">
      <div className="bg-slate-900 border border-slate-700/80 w-full max-w-4xl rounded-3xl p-6 sm:p-8 text-white shadow-2xl my-8 relative">
        
        {/* Kapat Butonu */}
        <button
          onClick={onClose}
          className="absolute top-6 right-6 p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-6">
          <div className="p-3 bg-ancar-bordeaux/30 border border-ancar-gold/30 rounded-2xl text-ancar-gold">
            <CarFront className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold">Yeni Araç Servis Kabul Formu</h2>
            <p className="text-xs text-slate-400">4 açı fotoğraflı, OCR plaka denetimli ve müşteri erişimli kayıt</p>
          </div>
        </div>

        {errorMsg && (
          <div className="mb-4 p-3 rounded-xl bg-rose-950/60 border border-rose-800 text-rose-300 text-xs flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 shrink-0 text-rose-400" />
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div className="mb-4 p-3 rounded-xl bg-emerald-950/60 border border-emerald-800 text-emerald-300 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
            <span>{successMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* 4 KUTULU SEMBOLİK FOTOĞRAF YÜKLEME ALANI */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
              Araç 4 Açı Fotoğrafları (Zorunlu)
            </label>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {photoSlots.map((slot) => (
                <label
                  key={slot.key}
                  className="flex flex-col items-center justify-center h-36 rounded-2xl border-2 border-dashed border-slate-700 bg-slate-800/40 hover:bg-slate-800/80 hover:border-ancar-gold/60 cursor-pointer transition relative overflow-hidden group"
                >
                  {previews[slot.key] ? (
                    <img
                      src={previews[slot.key]}
                      alt={slot.label}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="flex flex-col items-center text-center p-2">
                      <Upload className="w-6 h-6 text-slate-500 group-hover:text-ancar-gold mb-1 transition-colors" />
                      <span className="text-xs font-semibold text-slate-300">{slot.label}</span>
                      <span className="text-[10px] text-ancar-gold/70 mt-1">{slot.sub}</span>
                    </div>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    required
                    onChange={(e) => handleFileChange(slot.key, e)}
                    className="hidden"
                  />
                </label>
              ))}
            </div>
          </div>

          {/* ARAÇ & MÜŞTERİ BİLGİLERİ */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs text-slate-400 mb-1">Araç Markası</label>
              <input
                type="text"
                required
                placeholder="Örn: Honda, Yamaha, BMW"
                value={formData.brand}
                onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3.5 py-2 text-sm text-white focus:border-ancar-gold focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">Model / Yıl</label>
              <input
                type="text"
                required
                placeholder="Örn: Civic 2016 / MT-25"
                value={formData.model}
                onChange={(e) => setFormData({ ...formData, model: e.target.value })}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3.5 py-2 text-sm text-white focus:border-ancar-gold focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">Mevcut Kilometre (KM)</label>
              <input
                type="number"
                required
                placeholder="Örn: 94500"
                value={formData.km}
                onChange={(e) => setFormData({ ...formData, km: e.target.value })}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3.5 py-2 text-sm text-white focus:border-ancar-gold focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs text-slate-400 mb-1">Plaka (Müşteri Şifresi)</label>
              <input
                type="text"
                required
                placeholder="Örn: 06 ANK 06"
                value={formData.plate}
                onChange={(e) => setFormData({ ...formData, plate: e.target.value.toUpperCase() })}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3.5 py-2 text-sm font-mono tracking-wider text-white focus:border-ancar-gold focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">Müşteri TC (Müşteri Kullanıcı Adı)</label>
              <input
                type="text"
                maxLength={11}
                required
                placeholder="11 haneli TC no"
                value={formData.customerTc}
                onChange={(e) => setFormData({ ...formData, customerTc: e.target.value })}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3.5 py-2 text-sm text-white focus:border-ancar-gold focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">Müşteri Telefon Numarası</label>
              <input
                type="tel"
                required
                placeholder="05xxxxxxxxx"
                value={formData.customerPhone}
                onChange={(e) => setFormData({ ...formData, customerPhone: e.target.value })}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3.5 py-2 text-sm text-white focus:border-ancar-gold focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1">Müşteri Şikayeti / Talep Notu</label>
            <textarea
              rows={3}
              required
              placeholder="Örn: Frenlerden ses geliyor, 90.000 km periyodik yağ ve filtre bakımı yapılacak..."
              value={formData.customerComplaint}
              onChange={(e) => setFormData({ ...formData, customerComplaint: e.target.value })}
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3.5 py-2 text-sm text-white focus:border-ancar-gold focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm font-medium transition"
            >
              Vazgeç
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2.5 rounded-xl bg-ancar-bordeaux hover:bg-ancar-bordeauxDark text-white text-sm font-semibold border border-ancar-gold/40 shadow-lg transition"
            >
              {submitting ? 'Kaydediliyor ve OCR Doğrulanıyor...' : 'Aracı Sisteme Kaydet'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};