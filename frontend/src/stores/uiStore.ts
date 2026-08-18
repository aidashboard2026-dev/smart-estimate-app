import { create } from 'zustand';

interface UIState {
  sidebarOpen: boolean;
  mobileDrawerOpen: boolean;
  searchOpen: boolean;
  aiPanelOpen: boolean;
  activeTab: string;
  theme: 'dark' | 'light';
  toggleSidebar: () => void;
  toggleMobileDrawer: () => void;
  setSearchOpen: (open: boolean) => void;
  setAiPanelOpen: (open: boolean) => void;
  setActiveTab: (tab: string) => void;
  setTheme: (theme: 'dark' | 'light') => void;
}

export const useUIStore = create<UIState>((set) => ({
  sidebarOpen: true,
  mobileDrawerOpen: false,
  searchOpen: false,
  aiPanelOpen: false,
  activeTab: 'documents',
  theme: 'dark',
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  toggleMobileDrawer: () => set((state) => ({ mobileDrawerOpen: !state.mobileDrawerOpen })),
  setSearchOpen: (open) => set({ searchOpen: open }),
  setAiPanelOpen: (open) => set({ aiPanelOpen: open }),
  setActiveTab: (tab) => set({ activeTab: tab }),
  setTheme: (theme) => set({ theme }),
}));
