import React from 'react';
import { money } from '../../config/format';

// Müşteriye araçta kullanılan parçaları ve fiyatlarını gösterir
export const PartsUsedList = ({ usedParts = [] }) =>
  usedParts.length === 0 ? (
    <p className="text-xs text-slate-500 italic">Henüz parça kaydı girilmemiş.</p>
  ) : (
    <div className="space-y-2">
      {usedParts.map((u) => (
        <div key={u.id} className="flex justify-between p-3 bg-slate-800/40 rounded-xl border border-slate-800 text-xs">
          <span className="text-white">{u.part.name} × {u.quantity}</span>
          <span className="text-slate-400 font-mono">{money(u.quantity * u.part.unitPrice)}</span>
        </div>
      ))}
    </div>
  );
