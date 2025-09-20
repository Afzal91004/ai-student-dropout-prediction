// src/stores/authStore.js
import { create } from "zustand";
import { persist } from "zustand/middleware";
import api from "../services/api";
import toast from "react-hot-toast";

const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      loading: false,

      // Initialize auth from localStorage
      initializeAuth: () => {
        set({ loading: true });
        const token = localStorage.getItem("token");
        if (token) {
          // Set token in API headers
          api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
          // Verify token by fetching user profile
          get().fetchProfile();
        } else {
          set({ loading: false });
        }
      },

      // Login action
      login: async (email, password) => {
        set({ loading: true });
        try {
          const response = await api.post("/auth/login", { email, password });
          const { token, user } = response.data;

          // Store token in localStorage and API headers
          localStorage.setItem("token", token);
          api.defaults.headers.common["Authorization"] = `Bearer ${token}`;

          set({ user, token, loading: false });
          toast.success(`Welcome back, ${user.name}!`);
          return { success: true };
        } catch (error) {
          set({ loading: false });
          const message = error.response?.data?.error || "Login failed";
          toast.error(message);
          return { success: false, error: message };
        }
      },

      // Register action
      register: async (userData) => {
        set({ loading: true });
        try {
          const response = await api.post("/auth/register", userData);
          const { token, user } = response.data;

          localStorage.setItem("token", token);
          api.defaults.headers.common["Authorization"] = `Bearer ${token}`;

          set({ user, token, loading: false });
          toast.success(`Account created successfully! Welcome, ${user.name}`);
          return { success: true };
        } catch (error) {
          set({ loading: false });
          const message = error.response?.data?.error || "Registration failed";
          toast.error(message);
          return { success: false, error: message };
        }
      },

      // Fetch user profile
      fetchProfile: async () => {
        try {
          const response = await api.get("/auth/profile");
          set({ user: response.data.user, loading: false });
        } catch (error) {
          // Token is invalid, logout
          get().logout();
        }
      },

      // Update profile
      updateProfile: async (profileData) => {
        set({ loading: true });
        try {
          const response = await api.put("/auth/profile", profileData);
          set({ user: response.data.user, loading: false });
          toast.success("Profile updated successfully");
          return { success: true };
        } catch (error) {
          set({ loading: false });
          const message =
            error.response?.data?.error || "Profile update failed";
          toast.error(message);
          return { success: false, error: message };
        }
      },

      // Logout action
      logout: () => {
        localStorage.removeItem("token");
        delete api.defaults.headers.common["Authorization"];
        set({ user: null, token: null, loading: false });
        toast.success("Logged out successfully");
      },

      // Refresh token
      refreshToken: async () => {
        try {
          const response = await api.post("/auth/refresh");
          const { token } = response.data;

          localStorage.setItem("token", token);
          api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
          set({ token });

          return { success: true };
        } catch (error) {
          get().logout();
          return { success: false };
        }
      },

      // Check if user has permission
      hasPermission: (requiredRole) => {
        const { user } = get();
        if (!user) return false;

        const roleHierarchy = { admin: 3, mentor: 2, user: 1 };
        const userRole = roleHierarchy[user.role] || 0;
        const required = roleHierarchy[requiredRole] || 0;

        return userRole >= required;
      },

      // Check if user is admin
      isAdmin: () => {
        const { user } = get();
        return user?.role === "admin";
      },

      // Check if user is mentor
      isMentor: () => {
        const { user } = get();
        return user?.role === "mentor" || user?.role === "admin";
      },
    }),
    {
      name: "auth-storage",
      partialize: (state) => ({
        user: state.user,
        token: state.token,
      }),
    }
  )
);

export { useAuthStore };
