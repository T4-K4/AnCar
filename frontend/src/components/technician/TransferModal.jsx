import React, { useState, useEffect } from 'react';
import axiosClient from '../../api/axiosClient';
import { UserCheck, X, AlertCircle } from 'lucide-react';

export const TransferModal = ({ isOpen, onClose, vehicle, onTransferred }) => {
  if (!isOpen || !vehicle) return null;

  const [staffList, setStaffList] = useState([]);
  const [targetTechId, setTargetTechId] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchStaff = async () => {
      try {
        const res = await axiosClient.get('/staff');
        // Kendi dışındaki aktif ustaları listele
        const currentUserId = JSON.parse(localStorage.getItem('ancar_user') || '{}').technicianId;
        setStaffList(res.data.filter((s) => s.id !== currentUserId && s.isActive));
      } catch (err) {
        console.error('Usta listesi alınamadı:', err);
      }
    };
    fetchStaff();
  }, []);

  const handleTransfer = async (e) => {
    e.preventDefault();
    if (!targetTechId) return;
    setLoading(true);
    setError('');

    try {
      await axiosClient.post(`/vehicles/${vehicle.id}/transfer`, {
        targetTechnicianId: targetTechId,
      });
      alert('Devir talebi ilgili ustaya iletildi. Usta onayladığında araç onun listesine geçecektir.');
      onTransferred();
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Devir işlemi sırasında bir hata oluştu.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
      <div className="bg-slate-900 border border-slate-700 p-6 rounded-3xl max-w-md w-full text-white shadow-2xl relative">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-1.5 text-slate-400 hover:text-white"
        >
          <X className="w-5 h-5" />
        </button>

        <h3 className="text-base font-bold mb-2 flex items-center gap-2">
          <UserCheck className="w-5 h-5 text-ancar-gold" />
          Aracı Başka Ustaya Devret
        </h3>
        <p className="text-xs text-slate-400 mb-4">
          <strong className="text-white">{vehicle.plate}</strong> plakalı aracı devredeceğiniz ustayı seçin:
        </p>

        {error && (
          <div className="mb-4 p-2.5 rounded-xl bg-rose-950/60 border border-rose-800 text-rose-300 text-xs">
            {error}
          </div>
        )}

        <form onSubmit={handleTransfer} className="space-y-4">
          <div>
            <label className="block text-xs text-slate-400 mb-1">Devralacak Teknisyen</label>
            <select
              required
              value={targetTechId}
              onChange={(e) => setTargetTechId(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
            >
              <option value="">Usta Seçiniz...</option>
              {staffList.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.fullName} ({s.phoneNumber})
                </option>
              ))}
            </select>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-slate-800 text-xs text-slate-300"
            >
              İptal
            </button>
            <button
              type="submit"
              disabled={loading || !targetTechId}
              className="px-5 py-2 rounded-xl bg-ancar-bordeaux hover:bg-ancar-bordeauxDark text-xs text-white font-semibold border border-ancar-gold/30"
            >
              {loading ? 'İletiliyor...' : 'Devir Talebi Gönder'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};