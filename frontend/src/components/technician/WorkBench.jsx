import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Save, ArrowRightLeft } from 'lucide-react';
import axiosClient from '../../api/axiosClient';
import { TECH_ACTIONS, TEXT } from '../../config/texts';
import { money } from '../../config/format';
import { uploadUrl } from '../../config/env';
import { StatusBadge } from '../shared/StatusBadge';
import { TransferModal } from './TransferModal';

const PHOTOS = [
  ['photoFront', 'Ön'],
  ['photoBack', 'Arka'],
  ['photoRight', 'Sağ'],
  ['photoLeft', 'Sol']
];

const box = 'bg-[#0b101c] border border-slate-800 rounded-3xl p-5 space-y-3';
const input = 'w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white outline-none focus:border-amber-400';

// Ustanın seçili araç üzerinde çalıştığı alan
export const WorkBench = ({ vehicle, onUpdate, onTransferred }) => {
  const [note, setNote] = useState('');
  const [labor, setLabor] = useState(0);
  const [holdReason, setHoldReason] = useState('');
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [message, setMessage] = useState('');
  const [showTransfer, setShowTransfer] = useState(false);

  // Başka araç seçilince formu o aracın bilgileriyle doldur
  useEffect(() => {
    setNote(vehicle.technicianNote || '');
    setLabor(vehicle.laborPrice || 0);
    setHoldReason('');
    setQuery('');
    setMessage('');
  }, [vehicle.id]);

  // Parça arama: yazmayı bırakınca 300 ms sonra arar
  useEffect(() => {
    if (query.trim().length < 2) return setResults([]);
    const timer = setTimeout(() => {
      axiosClient.get('/stock/parts/search', { params: { q: query.trim() } }).then((res) => setResults(res.data));
    }, 300);
    return () => clearTimeout(timer);
  }, [query]);

  // Tüm istekler için ortak: hata varsa göster, başarılıysa aracı güncelle
  const run = async (request, okMessage = '') => {
    setMessage('');
    try {
      const res = await request();
      onUpdate(res.data);
      setMessage(okMessage);
    } catch (err) {
      setMessage(err.response?.data?.message || 'İşlem başarısız.');
    }
  };

  const changeStatus = (status) =>
    run(() => axiosClient.put(`/vehicles/${vehicle.id}/status`, { status, holdReason }));
  const saveWork = () =>
    run(() => axiosClient.put(`/vehicles/${vehicle.id}/work`, { technicianNote: note, laborPrice: labor }), TEXT.saved);
  const addPart = (partId) =>
    run(() => axiosClient.post(`/vehicles/${vehicle.id}/parts`, { partId, quantity: 1 })).then(() => setQuery(''));
  const removePart = (usedPartId) =>
    run(() => axiosClient.delete(`/vehicles/${vehicle.id}/parts/${usedPartId}`));

  const canEditParts = ['IN_PROGRESS', 'ON_HOLD'].includes(vehicle.status);
  const actions = TECH_ACTIONS[vehicle.status] || [];

  return (
    <div className="space-y-5">
      {/* Araç bilgisi ve durum butonları */}
      <div className={box}>
        <div className="flex flex-wrap justify-between items-start gap-3">
          <div>
            <h2 className="text-2xl font-black font-mono text-white tracking-wider">{vehicle.plate}</h2>
            <p className="text-sm text-slate-300">{vehicle.brand} {vehicle.model} · {vehicle.km} KM</p>
          </div>
          <StatusBadge status={vehicle.status} />
        </div>

        {vehicle.customerComplaint && (
          <p className="text-sm text-slate-300">
            <b className="text-amber-400">{TEXT.complaint}:</b> {vehicle.customerComplaint}
          </p>
        )}
        {vehicle.status === 'ON_HOLD' && vehicle.holdReason && (
          <p className="text-sm text-rose-300">Bekleme nedeni: {vehicle.holdReason}</p>
        )}

        <div className="grid grid-cols-4 gap-2">
          {PHOTOS.filter(([key]) => vehicle[key]).map(([key, label]) => (
            <a key={key} href={uploadUrl(vehicle[key])} target="_blank" rel="noreferrer" className="block">
              <img src={uploadUrl(vehicle[key])} alt={label} className="w-full h-16 object-cover rounded-lg border border-slate-700" />
            </a>
          ))}
        </div>

        {vehicle.status === 'IN_PROGRESS' && (
          <input value={holdReason} onChange={(e) => setHoldReason(e.target.value)} placeholder={TEXT.holdReason} className={input} />
        )}

        <div className="flex flex-wrap gap-2">
          {actions.map((a) => (
            <button
              key={a.to}
              onClick={() => changeStatus(a.to)}
              className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-black text-sm font-bold"
            >
              {a.label}
            </button>
          ))}
          <button
            onClick={() => setShowTransfer(true)}
            className="ml-auto flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-sm text-slate-200"
          >
            <ArrowRightLeft className="w-4 h-4" /> {TEXT.transfer}
          </button>
        </div>

        {message && <p className="text-sm text-amber-300">{message}</p>}
      </div>

      {/* Not ve işçilik */}
      <div className={box}>
        <label className="text-xs font-mono text-slate-400">{TEXT.note}</label>
        <textarea rows={3} value={note} onChange={(e) => setNote(e.target.value)} placeholder={TEXT.notePlaceholder} className={input} />
        <div className="flex items-end gap-3">
          <label className="flex-1">
            <span className="text-xs font-mono text-slate-400">{TEXT.labor}</span>
            <input type="number" min="0" value={labor} onChange={(e) => setLabor(e.target.value)} className={input} />
          </label>
          <button onClick={saveWork} className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-sm font-bold">
            <Save className="w-4 h-4" /> {TEXT.save}
          </button>
        </div>
      </div>

      {/* Parçalar */}
      <div className={box}>
        <p className="text-xs font-mono text-slate-400">{TEXT.parts}</p>

        {canEditParts ? (
          <div className="relative">
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={TEXT.partSearch} className={input} />
            {results.length > 0 && (
              <div className="absolute z-20 mt-1 w-full bg-slate-900 border border-slate-700 rounded-xl max-h-60 overflow-y-auto">
                {results.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => addPart(p.id)}
                    className="w-full flex justify-between items-center px-3 py-2 text-sm hover:bg-slate-800 text-left"
                  >
                    <span>
                      {p.name} <span className="text-slate-500 font-mono text-xs">{p.partCode}</span>
                    </span>
                    <span className="flex items-center gap-2 text-xs text-slate-400">
                      Stok: {p.quantity} · {money(p.unitPrice)} <Plus className="w-4 h-4 text-amber-400" />
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        ) : (
          <p className="text-xs text-slate-500">{TEXT.partsOnlyInProgress}</p>
        )}

        {vehicle.usedParts.length === 0 ? (
          <p className="text-sm text-slate-500 italic">{TEXT.noParts}</p>
        ) : (
          vehicle.usedParts.map((u) => (
            <div key={u.id} className="flex justify-between items-center p-3 bg-slate-900/60 rounded-xl border border-slate-800 text-sm">
              <span>{u.part.name} × {u.quantity}</span>
              <span className="flex items-center gap-3">
                <span className="font-mono text-slate-300">{money(u.quantity * u.part.unitPrice)}</span>
                {canEditParts && (
                  <button onClick={() => removePart(u.id)} className="text-rose-400 hover:text-rose-300" title="Çıkar">
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </span>
            </div>
          ))
        )}

        <div className="flex justify-between pt-3 border-t border-slate-800 font-bold">
          <span className="text-slate-400">{TEXT.total}</span>
          <span className="text-amber-400 font-mono">{money(vehicle.totalPrice)}</span>
        </div>
      </div>

      {showTransfer && (
        <TransferModal
          vehicle={vehicle}
          onClose={(done) => {
            setShowTransfer(false);
            if (done) setMessage(done);
            onTransferred?.();
          }}
        />
      )}
    </div>
  );
};
