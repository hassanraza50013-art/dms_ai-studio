import { create } from 'zustand';

interface UIState {
  sidebarCollapsed: boolean;
  activeModule: string | null;
  notificationCount: number;
  theme: 'light' | 'dark';
  toggleSidebar: () => void;
  setSidebarCollapsed: (v: boolean) => void;
  setActiveModule: (module: string | null) => void;
  setNotificationCount: (count: number) => void;
  setTheme: (theme: 'light' | 'dark') => void;
  toggleTheme: () => void;
}

export const useUIStore = create<UIState>((set) => ({
  sidebarCollapsed: false,
  activeModule: 'dashboard',
  notificationCount: 0,
  theme: (localStorage.getItem('theme') as 'light' | 'dark') || 'light',
  toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
  setSidebarCollapsed: (v) => set({ sidebarCollapsed: v }),
  setActiveModule: (module) => set({ activeModule: module }),
  setNotificationCount: (count) => set({ notificationCount: count }),
  setTheme: (theme) => {
    localStorage.setItem('theme', theme);
    set({ theme });
  },
  toggleTheme: () => set((s) => {
    const newTheme = s.theme === 'light' ? 'dark' : 'light';
    localStorage.setItem('theme', newTheme);
    return { theme: newTheme };
  }),
}));
