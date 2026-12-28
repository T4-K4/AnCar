// Sunucu adresi. Geliştirmede localhost:5000, yayında sitenin kendi adresi kullanılır.
// Farklı bir sunucu kullanmak istersen frontend/.env içine VITE_API_URL=https://... yaz.
export const SERVER_URL = import.meta.env.VITE_API_URL ?? (import.meta.env.DEV ? 'http://localhost:5000' : '');
export const API_URL = `${SERVER_URL}/api`;
export const uploadUrl = (path) => (path ? `${SERVER_URL}/uploads/${path}` : '');
