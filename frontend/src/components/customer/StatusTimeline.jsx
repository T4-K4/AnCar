import React from 'react';
import { Check } from 'lucide-react';
import { CUSTOMER_STEPS } from '../../config/texts';

// "Parça bekliyor" müşteriye "usta bakımında" adımında gösterilir
const stepIndex = (status) =>
  status === 'ON_HOLD' ? 1 : Math.max(0, CUSTOMER_STEPS.findIndex((s) => s.key === status));

export const StatusTimeline = ({ status }) => {
  const current = stepIndex(status);
  return (
    <div className="grid grid-cols-4 gap-2">
      {CUSTOMER_STEPS.map((s, i) => (
        <div key={s.key} className="flex flex-col items-center text-center gap-2">
          <div
            className={`w-10 h-10 rounded-2xl flex items-center justify-center font-bold ${
              i <= current ? 'bg-ancar-bordeaux border-2 border-ancar-gold' : 'bg-slate-800 text-slate-500'
            }`}
          >
            {i < current ? <Check className="w-5 h-5" /> : i + 1}
          </div>
          <span className={`text-xs font-bold ${i <= current ? 'text-white' : 'text-slate-500'}`}>{s.label}</span>
        </div>
      ))}
    </div>
  );
};
