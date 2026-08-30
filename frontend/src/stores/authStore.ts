import { create } from 'zustand';

interface AuthState {
  user: any | null;
  token: string | null;
  isAuthenticated: boolean;
  setUser: (user: any, token: string) => void;
  logout: () => void;
}

const devUser = import.meta.env.DEV
  ? { uid: 'dev-user-001', email: 'developer@example.com', displayName: 'Dev Owner' }
  : null;
const initialToken = localStorage.getItem('auth_token') || (import.meta.env.DEV ? 'dev-token' : null);

export const useAuthStore = create<AuthState>((set) => ({
  user: devUser,
  token: initialToken,
  isAuthenticated: Boolean(initialToken),
  setUser: (user, token) => {
    localStorage.setItem('auth_token', token);
    set({ user, token, isAuthenticated: true });
  },
  logout: () => {
    localStorage.removeItem('auth_token');
    set({ user: null, token: null, isAuthenticated: false });
  },
}));
