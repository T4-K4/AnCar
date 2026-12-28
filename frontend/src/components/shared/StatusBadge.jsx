import React from 'react';
import { STATUS } from '../../config/texts';

// Araç durumunu renkli etiket olarak gösterir
export const StatusBadge = ({ status }) => {
  const s = STATUS[status] || STATUS.QUEUED;
  return (
    <span className={`px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold uppercase border whitespace-nowrap ${s.color}`}>
      {s.label}
    </span>
  );
};
