import axios from "axios";

axios.defaults.timeout = 4000;

export const API_BASE =
  process.env.NODE_ENV === "production"
    ? "/api"
    : `http://${window.location.hostname}:5000/api`;

export const APPOINTMENTS_URL = `${API_BASE}/appointments`;

export const authHeaders = (token) => ({
  headers: {
    Authorization: `Bearer ${token}`,
  },
});
