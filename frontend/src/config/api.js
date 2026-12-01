// Set VITE_API_BASE_URL to the deployed backend URL (e.g. https://xxx.vercel.app/api).
// Locally it stays relative and the Vite dev server proxies /api to the backend.
export const API = import.meta.env.VITE_API_BASE_URL || '/api'
