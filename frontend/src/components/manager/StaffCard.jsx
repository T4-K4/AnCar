import React, { useState, useEffect } from 'react';
import axiosClient from '../../api/axiosClient';
import { 
  Users, 
  Plus, 
  Phone, 
  CreditCard, 
  Calendar, 
  Trash2, 
  Edit3, 
  X, 
  AlertTriangle,
  ShieldCheck,
  Loader2
} from 'lucide-react';

export const StaffCard = () => {
  const [staffList, setStaffList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingStaff, setEditingStaff] = useState(null);
  const [deletingStaff, setDeletingStaff] = useState(null);

  const [formData, setFormData] = useState({
    fullName: '',
    phoneNumber: '',
    tc: '',
    age: ''
  });

  const fetchStaff = async () => {
    try {
      setLoading(true);
      setErrorMsg('');
      const res = await axiosClient.get('/staff');
      if (res.data?.success) {
        setStaffList(res.data.data || []);
      } else if (Array.isArray(res.data)) {
        setStaffList(res.data);
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Personeller alınamadı.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStaff();
  }, []);

  const resetForm = () => {
    setFormData({ fullName: '', phoneNumber: '', tc: '', age: '' });
    setErrorMsg('');
    setSubmitting(false);
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (submitting) return;

    try {
      setSubmitting(true);
      setErrorMsg('');
      const res = await axiosClient.post('/staff', formData);
      if (res.data?.success) {
        setIsAddModalOpen(false);
        resetForm();
        await fetchStaff();
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Personel eklenemedi.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (submitting || !editingStaff) return;

    try {
      setSubmitting(true);
      setErrorMsg('');
      const res = await axiosClient.put(`/staff/${editingStaff.id}`, formData);
      if (res.data?.success) {
        setEditingStaff(null);
        resetForm();
        await fetchStaff();
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Güncelleme başarısız.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingStaff || submitting) return;

    try {
      setSubmitting(true);
      const res = await axiosClient.delete(`/staff/${deletingStaff.id}`);
      if (res.data?.success) {
        setDeletingStaff(null);
        setEditingStaff(null);
        await fetchStaff();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Silme işlemi başarısız.');
    } finally {
      setSubmitting(false);
    }
  };

  const openEditModal = (staff) => {
    setEditingStaff(staff);
    setFormData({
      fullName: staff.fullName || '',
      phoneNumber: staff.phoneNumber || '',
      tc: staff.tc || '',
      age: staff.age || ''
    });
    setErrorMsg('');
  };

  return (
    <div className="w-full max-w-7xl mx-auto py-6 px-4">
      
      {/* ÜST BİLGİ VE BUTON */}
      <div className="flex flex-col sm:flex-row items-center justify-between pb-6 mb-8 border-b border-slate-800 gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-2xl font-black text-white tracking-wide">Servis Personel Kadrosu</h2>
            <p className="text-xs font-mono text-slate-400 mt-0.5">
              Toplam <span className="text-amber-400 font-bold">{staffList.length}</span> Kayıtlı Teknisyen / Usta
            </p>
          </div>
        </div>

        <button
          onClick={() => { resetForm(); setIsAddModalOpen(true); }}
          className="flex items-center gap-2.5 px-6 py-3 rounded-2xl bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 font-mono font-black text-xs tracking-wider shadow-[0_0_25px_rgba(245,158,11,0.3)] hover:scale-105 active:scale-95 transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4 stroke-[3]" />
          <span>YENİ PERSONEL EKLE</span>
        </button>
      </div>

      {/* SAYFA GENEL HATA BİLDİRİMİ */}
      {errorMsg && !isAddModalOpen && !editingStaff && (
        <div className="mb-6 p-4 rounded-2xl bg-rose-950/40 border border-rose-500/50 text-rose-300 text-xs font-mono flex items-center gap-3">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* KARTLAR */}
      {loading ? (
        <div className="py-20 flex flex-col items-center justify-center gap-3 font-mono text-xs text-slate-500">
          <Loader2 className="w-6 h-6 animate-spin text-amber-500" />
          <span>Personel kayıtları yükleniyor...</span>
        </div>
      ) : staffList.length === 0 ? (
        <div className="py-20 text-center border-2 border-dashed border-slate-800 rounded-3xl p-8">
          <Users className="w-12 h-12 text-slate-600 mx-auto mb-3" />
          <p className="text-slate-400 font-mono text-sm">Henüz kayıtlı bir teknisyen veya usta bulunmuyor.</p>
          <button
            onClick={() => { resetForm(); setIsAddModalOpen(true); }}
            className="mt-4 text-xs font-mono text-amber-400 underline hover:text-amber-300 cursor-pointer"
          >
            Hemen ilk personeli ekleyin
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {staffList.map((staff) => (
            <div
              key={staff.id}
              onClick={() => openEditModal(staff)}
              className="group relative p-6 rounded-3xl bg-[#0c111d] border-2 border-slate-800/90 hover:border-amber-400/80 transition-all duration-300 shadow-xl hover:shadow-[0_10px_30px_rgba(0,0,0,0.8)] cursor-pointer overflow-hidden flex flex-col justify-between"
              style={{
                backgroundImage: 'radial-gradient(ellipse at top left, rgba(245, 158, 11, 0.04) 0%, transparent 60%)'
              }}
            >
              <div>
                <div className="flex items-start justify-between mb-4">
                  <div className="w-14 h-14 rounded-2xl bg-slate-900 border border-slate-700 flex items-center justify-center text-amber-400 font-mono font-black text-xl group-hover:border-amber-400/80 transition-colors">
                    {staff.fullName?.slice(0, 2).toUpperCase() || 'US'}
                  </div>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-mono font-bold bg-amber-500/10 text-amber-400 border border-amber-500/30">
                    <ShieldCheck className="w-3 h-3" />
                    <span>TEKNİSYEN</span>
                  </span>
                </div>

                <h3 className="text-lg font-black text-white group-hover:text-amber-300 transition-colors">
                  {staff.fullName}
                </h3>
                <p className="text-xs font-mono text-slate-400 flex items-center gap-1.5 mt-2">
                  <Phone className="w-3.5 h-3.5 text-slate-500" />
                  <span>{staff.phoneNumber || 'Telefon Kaydı Yok'}</span>
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-800/80 grid grid-cols-2 gap-2 text-[11px] font-mono text-slate-400">
                <div className="flex items-center gap-1.5">
                  <CreditCard className="w-3.5 h-3.5 text-slate-500" />
                  <span>TC: •••••••{staff.tc ? String(staff.tc).slice(-4) : '••••'}</span>
                </div>
                <div className="flex items-center gap-1.5 justify-end">
                  <Calendar className="w-3.5 h-3.5 text-slate-500" />
                  <span>{staff.age ? `${staff.age} Yaşında` : 'Yaş Yok'}</span>
                </div>
              </div>

              <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <span className="p-1.5 rounded-xl bg-slate-800 text-slate-300 block hover:text-amber-400">
                  <Edit3 className="w-3.5 h-3.5" />
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* YENİ PERSONEL EKLEME MODALI */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="w-full max-w-md bg-[#0c111d] border-2 border-slate-700/80 rounded-3xl p-6 shadow-2xl relative">
            <button 
              onClick={() => setIsAddModalOpen(false)}
              className="absolute top-5 right-5 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
                <Plus className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-black text-white">Yeni Personel / Usta Ekle</h3>
                <p className="text-xs font-mono text-slate-400">Sisteme teknisyen kaydı oluşturun</p>
              </div>
            </div>

            {errorMsg && (
              <div className="mb-4 p-3 rounded-xl bg-rose-950/50 border border-rose-500/50 text-rose-300 text-xs font-mono">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-xs font-mono text-slate-400 mb-1">Personel Ad Soyad *</label>
                <input
                  type="text"
                  required
                  placeholder="Örn: Yunus Karadaş"
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white font-mono text-sm focus:border-amber-400 outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-mono text-slate-400 mb-1">Telefon *</label>
                  <input
                    type="text"
                    required
                    placeholder="05466370691"
                    value={formData.phoneNumber}
                    onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white font-mono text-sm focus:border-amber-400 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono text-slate-400 mb-1">TC Kimlik No (Şifre)</label>
                  <input
                    type="text"
                    maxLength={11}
                    placeholder="11 haneli TC"
                    value={formData.tc}
                    onChange={(e) => setFormData({ ...formData, tc: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white font-mono text-sm focus:border-amber-400 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-400 mb-1">Personel Yaşı</label>
                <input
                  type="number"
                  placeholder="Örn: 28"
                  value={formData.age}
                  onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white font-mono text-sm focus:border-amber-400 outline-none"
                />
              </div>

              <div className="flex gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="w-1/2 py-3 rounded-xl bg-slate-800 text-slate-300 font-mono text-xs font-bold hover:bg-slate-700 transition-colors"
                >
                  İptal
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-1/2 py-3 rounded-xl bg-amber-500 text-slate-950 font-mono text-xs font-black hover:bg-amber-400 transition-colors shadow-lg flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>{submitting ? 'Kaydediliyor...' : 'Kaydet'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DÜZENLEME MODALI */}
      {editingStaff && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="w-full max-w-md bg-[#0c111d] border-2 border-slate-700/80 rounded-3xl p-6 shadow-2xl relative">
            <button 
              onClick={() => setEditingStaff(null)}
              className="absolute top-5 right-5 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
                <Edit3 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-black text-white">Personel Kartını Düzenle</h3>
                <p className="text-xs font-mono text-slate-400">{editingStaff.fullName} adlı ustanın bilgileri</p>
              </div>
            </div>

            {errorMsg && (
              <div className="mb-4 p-3 rounded-xl bg-rose-950/50 border border-rose-500/50 text-rose-300 text-xs font-mono">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleUpdate} className="space-y-4">
              <div>
                <label className="block text-xs font-mono text-slate-400 mb-1">Personel Ad Soyad *</label>
                <input
                  type="text"
                  required
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white font-mono text-sm focus:border-cyan-400 outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-mono text-slate-400 mb-1">Telefon *</label>
                  <input
                    type="text"
                    required
                    value={formData.phoneNumber}
                    onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white font-mono text-sm focus:border-cyan-400 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono text-slate-400 mb-1">TC Kimlik No (Şifre)</label>
                  <input
                    type="text"
                    maxLength={11}
                    value={formData.tc}
                    onChange={(e) => setFormData({ ...formData, tc: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white font-mono text-sm focus:border-cyan-400 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-400 mb-1">Personel Yaşı</label>
                <input
                  type="number"
                  value={formData.age}
                  onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white font-mono text-sm focus:border-cyan-400 outline-none"
                />
              </div>

              <div className="pt-2 flex flex-col gap-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 rounded-xl bg-cyan-500 text-slate-950 font-mono text-xs font-black hover:bg-cyan-400 transition-colors shadow-lg flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>{submitting ? 'Kaydediliyor...' : 'Değişiklikleri Kaydet'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setDeletingStaff(editingStaff)}
                  className="w-full py-2.5 rounded-xl bg-rose-950/40 border border-rose-500/50 text-rose-400 font-mono text-xs font-bold hover:bg-rose-900/50 transition-colors flex items-center justify-center gap-2"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Personeli İşten Çıkar (Sil)</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* İŞTEN ÇIKARMA ONAYI */}
      {deletingStaff && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
          <div className="w-full max-w-sm bg-[#0c111d] border-2 border-rose-500/80 rounded-3xl p-6 shadow-2xl text-center">
            <div className="w-12 h-12 rounded-full bg-rose-500/10 border border-rose-500/40 text-rose-400 flex items-center justify-center mx-auto mb-4">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-black text-white">İşten Çıkarma Onayı</h3>
            <p className="text-xs font-mono text-slate-400 mt-2">
              <strong className="text-white">{deletingStaff.fullName}</strong> adlı ustanın yetkisi silinecektir. Emin misiniz?
            </p>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setDeletingStaff(null)}
                className="w-1/2 py-2.5 rounded-xl bg-slate-800 text-slate-300 font-mono text-xs font-bold hover:bg-slate-700"
              >
                Vazgeç
              </button>
              <button
                onClick={handleDelete}
                disabled={submitting}
                className="w-1/2 py-2.5 rounded-xl bg-rose-600 text-white font-mono text-xs font-black hover:bg-rose-500 shadow-lg disabled:opacity-50"
              >
                {submitting ? 'Siliniyor...' : 'Evet, Çıkar'}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default StaffCard;