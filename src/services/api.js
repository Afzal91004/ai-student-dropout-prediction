// src/services/api.js
import axios from "axios";
import toast from "react-hot-toast";

const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => {
    return response;
  },
  async (error) => {
    const originalRequest = error.config;

    // Handle 401 Unauthorized
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      // Try to refresh token
      try {
        const refreshResponse = await api.post("/auth/refresh");
        const { token } = refreshResponse.data;

        localStorage.setItem("token", token);
        api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
        originalRequest.headers.Authorization = `Bearer ${token}`;

        return api(originalRequest);
      } catch (refreshError) {
        // Refresh failed, logout user
        localStorage.removeItem("token");
        delete api.defaults.headers.common["Authorization"];
        window.location.href = "/login";
        return Promise.reject(refreshError);
      }
    }

    // Handle other errors
    if (error.response?.status >= 500) {
      toast.error("Server error. Please try again later.");
    } else if (error.response?.status === 404) {
      toast.error("Resource not found");
    } else if (error.response?.status === 403) {
      toast.error("Access denied");
    } else if (!error.response) {
      toast.error("Network error. Please check your connection.");
    }

    return Promise.reject(error);
  }
);

// API endpoints
export const authAPI = {
  login: (credentials) => api.post("/auth/login", credentials),
  register: (userData) => api.post("/auth/register", userData),
  profile: () => api.get("/auth/profile"),
  updateProfile: (data) => api.put("/auth/profile", data),
  refresh: () => api.post("/auth/refresh"),
};

export const studentsAPI = {
  getAll: (params = {}) => api.get("/students", { params }),
  getById: (id) => api.get(`/students/${id}`),
  create: (data) => api.post("/students", data),
  update: (id, data) => api.put(`/students/${id}`, data),
  delete: (id) => api.delete(`/students/${id}`),
  getStats: (id) => api.get(`/students/${id}/stats`),
  calculateRisk: (id) => api.post(`/students/${id}/calculate-risk`),
  getAlerts: (id) => api.get(`/students/${id}/alerts`),
  bulkAssignMentor: (data) => api.post("/students/bulk/assign-mentor", data),
  bulkCalculateRisk: (data) => api.post("/students/bulk/calculate-risk", data),
};

export const uploadAPI = {
  attendance: (formData) =>
    api.post("/upload/attendance", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  grades: (formData) =>
    api.post("/upload/grades", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  fees: (formData) =>
    api.post("/upload/fees", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  students: (formData) =>
    api.post("/upload/students", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  history: () => api.get("/upload/history"),
};

export const dashboardAPI = {
  overview: () => api.get("/dashboard/overview"),
  riskTrends: (days = 30) =>
    api.get("/dashboard/risk-trends", { params: { days } }),
  departments: () => api.get("/dashboard/departments"),
  highRiskStudents: (limit = 10) =>
    api.get("/dashboard/high-risk-students", { params: { limit } }),
  attendance: () => api.get("/dashboard/attendance"),
  academic: () => api.get("/dashboard/academic"),
  financial: () => api.get("/dashboard/financial"),
  interventions: () => api.get("/dashboard/interventions"),
  export: (format = "json") =>
    api.get("/dashboard/export", { params: { format } }),
};

export const alertsAPI = {
  getAll: (params = {}) => api.get("/alerts", { params }),
  getUnacknowledgedCount: () => api.get("/alerts/unacknowledged/count"),
  acknowledge: (id) => api.put(`/alerts/${id}/acknowledge`),
  bulkAcknowledge: (alertIds) =>
    api.put("/alerts/bulk/acknowledge", { alert_ids: alertIds }),
  create: (data) => api.post("/alerts", data),
  delete: (id) => api.delete(`/alerts/${id}`),
  getSummary: () => api.get("/alerts/summary"),
  getStatistics: (days = 30) =>
    api.get("/alerts/statistics", { params: { days } }),
};

export const mentorsAPI = {
  getAll: () => api.get("/mentors"),
  getById: (id) => api.get(`/mentors/${id}`),
  getInterventions: (id, params = {}) =>
    api.get(`/mentors/${id}/interventions`, { params }),
  createIntervention: (id, data) =>
    api.post(`/mentors/${id}/interventions`, data),
  updateIntervention: (interventionId, data) =>
    api.put(`/mentors/interventions/${interventionId}`, data),
  deleteIntervention: (interventionId) =>
    api.delete(`/mentors/interventions/${interventionId}`),
  getDashboard: (id) => api.get(`/mentors/${id}/dashboard`),
  assignStudents: (id, studentIds) =>
    api.post(`/mentors/${id}/assign-students`, { student_ids: studentIds }),
  getWorkload: (id) => api.get(`/mentors/${id}/workload`),
};

export default api;
