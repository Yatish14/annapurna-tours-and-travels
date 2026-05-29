import { create } from "zustand";

export interface UserSession {
  id: string;
  name: string;
  phone: string;
  role: "customer" | "driver" | "admin";
  driverStatus?: "pending" | "approved" | "rejected" | null;
  driverLocation?: string | null;
  driverAvailability?: boolean | null;
  driverRating?: number | null;
}

interface AuthState {
  user: UserSession | null;
  isLoading: boolean;
  initialized: boolean;
  setUser: (user: UserSession | null) => void;
  fetchSession: () => Promise<UserSession | null>;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isLoading: true,
  initialized: false,

  setUser: (user) => set({ user }),

  fetchSession: async () => {
    set({ isLoading: true });
    try {
      const res = await fetch("/api/auth/me");
      const data = await res.json();
      if (data.user) {
        set({ user: data.user, isLoading: false, initialized: true });
        return data.user;
      }
    } catch (error) {
      console.error("Error fetching session:", error);
    }
    set({ user: null, isLoading: false, initialized: true });
    return null;
  },

  logout: async () => {
    set({ isLoading: true });
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      set({ user: null, isLoading: false });
    }
  },
}));
