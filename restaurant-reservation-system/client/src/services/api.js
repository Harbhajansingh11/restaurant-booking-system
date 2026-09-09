import axios from "axios";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export const api = axios.create({
  baseURL: API_BASE,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // If token is invalid or expired, clear it
      localStorage.removeItem("token");
      localStorage.removeItem("userName");
      localStorage.removeItem("userEmail");
      window.dispatchEvent(new Event("storage"));
    }
    return Promise.reject(error);
  }
);

export const restaurantService = {
  getAll: (params = {}) => api.get("/restaurants", { params }),
  getById: (id) => api.get(`/restaurants/${id}`),
};

export const tableService = {
  getAll: () => api.get("/tables"),
};

export const reservationService = {
  getMyReservations: () => api.get("/reservations/my"),
  create: (data) => api.post("/reservations", data),
  cancel: (id) => api.delete(`/reservations/${id}`),
};

export const authService = {
  login: (credentials) => api.post("/auth/login", credentials),
  register: (userData) => api.post("/auth/register", userData),
};

export default api;
