export const API_BASE = `http://${window.location.hostname}:5000/api`;
export const APPOINTMENTS_URL = `${API_BASE}/appointments`;

export const authHeaders = (token) => ({ headers: { Authorization: `Bearer ${token}` } });