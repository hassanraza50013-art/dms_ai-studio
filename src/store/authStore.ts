import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { User, Abilities } from '../types';

interface AuthState {
  token: string | null;
  user: User | null;
  abilities: Abilities | null;
  isLoading: boolean;
  error: string | null;
  setAuth: (token: string, user: User, abilities: Abilities) => void;
  clearAuth: () => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  refreshToken: (newToken: string) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      user: null,
      abilities: null,
      isLoading: false,
      error: null,
      setAuth: (token, user, abilities) =>
        set({ token, user, abilities, error: null }),
      clearAuth: () => set({ token: null, user: null, abilities: null }),
      setLoading: (isLoading) => set({ isLoading }),
      setError: (error) => set({ error }),
      refreshToken: (newToken) => set({ token: newToken }),
    }),
    {
      name: 'dms-auth-storage',
      storage: createJSONStorage(() => localStorage),
    }
  )
);
