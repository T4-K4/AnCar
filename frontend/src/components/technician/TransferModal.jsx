import React, { useState, useEffect } from 'react';
import { UserCheck, X } from 'lucide-react';
import axiosClient from '../../api/axiosClient';
import { useAuth } from '../../context/AuthContext';

// Aracı başka bir ustaya devretme penceresi
export const TransferModal = ({ vehicle, onClose }) => {
  const { user } = useAuth();
  const [staff, setStaff] = useState([]);
  const [target, setTarget] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    axiosClient.get('/staff').then((res) => {
      setStaff((res.data.data || []).filter((s) => s.isActive && s.id !== user?.technicianId));
    });
  }, [user]);

  const send = async (e) => {
    e.preventDefault();
    try {
      await axiosClient.post(`/vehicles/${vehicle.id}/transfer`, { targetTechnicianId: target });
      onClose('Devir talebi gönderildi. Usta onaylayınca araç onun listesine geçecek.');
    } catch (err) {
      setMessage(err.response?.data?.message || 'Devir talebi gönderilemedi.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
      <form onSubmit={send} className="bg-slate-900 border border-slate-700 p-6 rounded-3xl max-w-md w-full text-white space-y-4 relative">
        <button type="button" onClick={() => onClose()} className="absolute top-5 right-5 text-slate-400 hover:text-white">
          <X className="w-5 h-5" />
        </button>
        <h3 className="font-bold flex items-center gap-2">
          <UserCheck className="w-5 h-5 text-ancar-gold" /> {vehicle.plate} aracını devret
        </h3>
        {message && <p className="p-2.5 rounded-xl bg-rose-950/60 border border-rose-800 text-rose-300 text-xs">{message}</p>}
        <select
          required
          value={target}
          onChange={(e) => setTarget(e.target.value)}
          className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-sm"
        >
          <option value="">Usta seçin...</option>
          {staff.map((s) => (
            <option key={s.id} value={s.id}>{s.fullName}</option>
          ))}
        </select>
        <div className="flex justify-end gap-2">
          <button type="button" onClick={() => onClose()} className="px-4 py-2 rounded-xl bg-slate-800 text-sm">İptal</button>
          <button className="px-5 py-2 rounded-xl bg-ancar-bordeaux hover:bg-ancar-bordeauxDark text-sm font-semibold border border-ancar-gold/30">
            Devir Talebi Gönder
          </button>
        </div>
      </form>
    </div>
  );
};
