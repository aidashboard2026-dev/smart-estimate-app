import { create } from 'zustand';

/*
 * ============================================================
 * APPLICATION NAVIGATION
 * ============================================================
 *
 * Keep all top-level application pages here.
 *
 * This project currently uses Zustand-based navigation,
 * not react-router-dom.
 */

export type AppTab =
  | 'dashboard'
  | 'workspace'
  | 'documents'
  | 'clients'
  | 'items'
  | 'sections'
  | 'offers'
  | 'recycle-bin'
  | 'settings'
  | 'staff-management'
  | 'staff-settings'
  | 'audit-logs'
  | 'ai';

interface UIState {
  sidebarOpen: boolean;
  mobileDrawerOpen: boolean;
  searchOpen: boolean;
  aiPanelOpen: boolean;

  activeTab: AppTab;

  /*
   * ============================================================
   * CLIENT SELECTION
   * ============================================================
   *
   * Stores the clients selected from the Clients page.
   * This allows the selected clients to be used later
   * in the Offers page.
   */
  selectedClientIds: string[];

  theme: 'dark' | 'light';

  toggleSidebar: () => void;
  toggleMobileDrawer: () => void;

  setSearchOpen: (open: boolean) => void;
  setAiPanelOpen: (open: boolean) => void;

  setActiveTab: (tab: AppTab) => void;

  /*
   * Client selection actions
   */
  setSelectedClientIds: (ids: string[]) => void;
  toggleClientSelection: (id: string) => void;
  clearSelectedClients: () => void;

  setTheme: (theme: 'dark' | 'light') => void;
}

/*
 * ============================================================
 * INITIAL TAB
 * ============================================================
 */

const getInitialTab = (): AppTab => {
  const savedTab = localStorage.getItem(
    'smart-estimate-active-tab'
  );

  const validTabs: AppTab[] = [
    'dashboard',
    'workspace',
    'documents',
    'clients',
    'items',
    'sections',
    'offers',
    'recycle-bin',
    'settings',
    'staff-management',
    'staff-settings',
    'audit-logs',
    'ai',
  ];

  if (
    savedTab &&
    validTabs.includes(savedTab as AppTab)
  ) {
    return savedTab as AppTab;
  }

  return 'workspace';
};

/*
 * ============================================================
 * UI STORE
 * ============================================================
 */

export const useUIStore = create<UIState>(
  (set) => ({
    /*
     * ========================================================
     * SIDEBAR / UI
     * ========================================================
     */

    sidebarOpen: true,
    mobileDrawerOpen: false,
    searchOpen: false,
    aiPanelOpen: false,

    /*
     * ========================================================
     * ACTIVE PAGE
     * ========================================================
     *
     * Restores the last opened page after browser refresh.
     */

    activeTab: getInitialTab(),

    /*
     * ========================================================
     * CLIENT SELECTION
     * ========================================================
     *
     * Selected client IDs are kept in Zustand so they can be
     * passed from Clients → Offers without creating another
     * client-selection system.
     */

    selectedClientIds: [],

    /*
     * ========================================================
     * THEME
     * ========================================================
     */

    theme: 'dark',

    /*
     * ========================================================
     * SIDEBAR ACTIONS
     * ========================================================
     */

    toggleSidebar: () =>
      set((state) => ({
        sidebarOpen: !state.sidebarOpen,
      })),

    toggleMobileDrawer: () =>
      set((state) => ({
        mobileDrawerOpen:
          !state.mobileDrawerOpen,
      })),

    /*
     * ========================================================
     * SEARCH
     * ========================================================
     */

    setSearchOpen: (open) =>
      set({
        searchOpen: open,
      }),

    /*
     * ========================================================
     * AI PANEL
     * ========================================================
     */

    setAiPanelOpen: (open) =>
      set({
        aiPanelOpen: open,
      }),

    /*
     * ========================================================
     * ACTIVE TAB
     * ========================================================
     *
     * Persist the current page so browser refresh keeps the
     * user on the same page.
     */

    setActiveTab: (tab) => {
      localStorage.setItem(
        'smart-estimate-active-tab',
        tab
      );

      set({
        activeTab: tab,
      });
    },

    /*
     * ========================================================
     * CLIENT SELECTION ACTIONS
     * ========================================================
     */

    setSelectedClientIds: (ids) =>
      set({
        selectedClientIds: ids,
      }),

    toggleClientSelection: (id) =>
      set((state) => ({
        selectedClientIds:
          state.selectedClientIds.includes(id)
            ? state.selectedClientIds.filter(
              (clientId) => clientId !== id
            )
            : [
              ...state.selectedClientIds,
              id,
            ],
      })),

    clearSelectedClients: () =>
      set({
        selectedClientIds: [],
      }),

    /*
     * ========================================================
     * THEME ACTION
     * ========================================================
     */

    setTheme: (theme) =>
      set({
        theme,
      }),
  })
);