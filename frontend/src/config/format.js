import { APP } from './texts';

export const money = (n) => `${Number(n || 0).toLocaleString('tr-TR', { maximumFractionDigits: 2 })} ${APP.currency}`;
export const date = (d) => new Date(d).toLocaleDateString('tr-TR');
