import { create } from "zustand";
import { UserDTO } from "@/lib/shared";
import axios from "axios";

interface UserState {
  user: UserDTO | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  setSession: (user: UserDTO, accessToken: string) => void;
  logoutUser: () => void;
  initializeSession: () => Promise<void>;
}

export const useUserStore = create<UserState>((set) => ({
  user: null,
  accessToken: null,
  isAuthenticated: false,
  isLoading: true,

  setSession: (user, accessToken) => {
    set({ user, accessToken, isAuthenticated: true, isLoading: false });
  },

  logoutUser: () => {
    set({ user: null, accessToken: null, isAuthenticated: false, isLoading: false });
  },

  initializeSession: async () => {
    set({ isLoading: true });
    try {
      // 1. Try silent refresh to obtain token
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"}/auth/refresh`,
        {},
        { withCredentials: true }
      );
      const { accessToken, user } = response.data;
      set({ user, accessToken, isAuthenticated: true, isLoading: false });
    } catch {
      // No active session or refresh token expired
      set({ user: null, accessToken: null, isAuthenticated: false, isLoading: false });
    }
  },
}));
