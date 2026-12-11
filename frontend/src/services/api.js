import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || (import.meta.env.PROD
    ? "https://pulseworks-api-8w1i.onrender.com/api"
    : "http://localhost:5000/api"),
  withCredentials: true,
  timeout: 20000
});

export function apiMessage(error, fallback) {
  return error.response?.data?.message || fallback;
}

export default api;
