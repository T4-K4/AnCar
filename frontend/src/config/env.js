// Sunucu adresi. Yayına alırken frontend/.env dosyasına VITE_API_URL=https://... yazman yeterli.
export const SERVER_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
export const API_URL = `${SERVER_URL}/api`;
export const uploadUrl = (path) => (path ? `${SERVER_URL}/uploads/${path}` : '');
