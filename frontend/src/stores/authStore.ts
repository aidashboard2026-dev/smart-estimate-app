
import { create } from 'zustand';

import {
  onIdTokenChanged,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  updateProfile,
  signOut,
  type User as FirebaseUser,
} from 'firebase/auth';

import { auth, googleProvider } from '../lib/firebase';
import { api } from '../services/api';

// Business Context Type
interface BusinessContext {
  actor_user_id: string;
  owner_user_id: string;
  role: 'owner' | 'staff';
  membership_id: string | null;
}

// Auth Store Interface
interface AuthState {
  user: FirebaseUser | null;
  token: string | null;
  backendProfile: any | null;
  businessContext: BusinessContext | null;

  isAuthenticated: boolean;
  isLoading: boolean;
  authError: string | null;

  initializeAuth: () => () => void;

  signInWithGoogle: () => Promise<void>;

  signInWithEmail: (
    email: string,
    password: string
  ) => Promise<void>;

  signUpWithEmail: (
    name: string,
    email: string,
    password: string
  ) => Promise<void>;

  resetPassword: (email: string) => Promise<void>;

  verifyBackendProfile: () => Promise<void>;

  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: null,
  backendProfile: null,
  businessContext: null,

  isAuthenticated: false,
  isLoading: true,
  authError: null,

  // Initialize Firebase Authentication
  initializeAuth: () => {
    set({ isLoading: true });

    const unsubscribe = onIdTokenChanged(
      auth,
      async (firebaseUser) => {
        if (!firebaseUser) {
          localStorage.removeItem('auth_token');

          set({
            user: null,
            token: null,
            backendProfile: null,
            businessContext: null,
            isAuthenticated: false,
            isLoading: false,
            authError: null,
          });

          return;
        }

        set({
          user: firebaseUser,
          isAuthenticated: false,
          isLoading: true,
          backendProfile: null,
          businessContext: null,
          authError: null,
        });

        try {
          const token = await firebaseUser.getIdToken();

          localStorage.setItem('auth_token', token);

          // Get Backend User Profile
          const response = await api.get('/users/me');

          // Get Business Role and Context
          const businessResponse = await api.get('/members/me');

          set({
            user: firebaseUser,
            token,
            backendProfile: response.data,
            businessContext: businessResponse.data,
            isAuthenticated: true,
            isLoading: false,
            authError: null,
          });

          console.log(
            'Business Role:',
            businessResponse.data.role
          );

        } catch (error: any) {
          console.error(
            'Backend authentication failed:',
            error
          );

          set({
            isAuthenticated: false,
            isLoading: false,
            backendProfile: null,
            businessContext: null,
            authError:
              error.response?.data?.detail ||
              error.message ||
              'Backend account verification failed.',
          });
        }
      }
    );

    return unsubscribe;
  },

  // Google Login
  signInWithGoogle: async () => {
    set({ authError: null });

    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error: any) {
      set({
        authError:
          error.message || 'Google sign-in failed.',
      });

      throw error;
    }
  },


  // Email and Password Login
  signInWithEmail: async (email, password) => {
    set({ authError: null });

    try {
      await signInWithEmailAndPassword(
        auth,
        email.trim(),
        password
      );
    } catch (error: any) {
      console.error('Email login failed:', error);

      set({
        authError:
          error.code === 'auth/invalid-credential'
            ? 'Invalid email or password.'
            : error.code === 'auth/too-many-requests'
              ? 'Too many attempts. Please try again later.'
              : error.message || 'Login failed.',
      });

      throw error;
    }
  },

  // Email and Password Signup
  signUpWithEmail: async (name, email, password) => {
    set({ authError: null });

    try {
      const credential = await createUserWithEmailAndPassword(
        auth,
        email.trim(),
        password
      );

      await updateProfile(credential.user, {
        displayName: name.trim(),
      });
    } catch (error: any) {
      console.error('Signup failed:', error);

      set({
        authError:
          error.code === 'auth/email-already-in-use'
            ? 'This email is already registered.'
            : error.code === 'auth/weak-password'
              ? 'Password is too weak.'
              : error.code === 'auth/invalid-email'
                ? 'Invalid email address.'
                : error.message || 'Signup failed.',
      });

      throw error;
    }
  },

  // Forgot Password
  resetPassword: async (email) => {
    set({ authError: null });

    try {
      await sendPasswordResetEmail(
        auth,
        email.trim()
      );
    } catch (error: any) {
      console.error('Password reset failed:', error);

      set({
        authError:
          error.code === 'auth/invalid-email'
            ? 'Invalid email address.'
            : error.message || 'Password reset failed.',
      });

      throw error;
    }
  },

  // Backend Profile and Business Context Verification
  verifyBackendProfile: async () => {
    const firebaseUser = auth.currentUser;

    if (!firebaseUser) {
      set({
        isAuthenticated: false,
        businessContext: null,
        authError: 'Please sign in again.',
      });

      return;
    }

    set({
      isLoading: true,
      authError: null,
    });

    try {
      const token = await firebaseUser.getIdToken(true);

      localStorage.setItem('auth_token', token);

      // Get Backend User Profile
      const response = await api.get('/users/me');

      // Get Business Role and Context
      const businessResponse = await api.get('/members/me');

      set({
        user: firebaseUser,
        token,
        backendProfile: response.data,
        businessContext: businessResponse.data,
        isAuthenticated: true,
        isLoading: false,
        authError: null,
      });

      console.log(
        'Business Role:',
        businessResponse.data.role
      );

    } catch (error: any) {
      console.error(
        'Backend verification failed:',
        error
      );

      set({
        isAuthenticated: false,
        isLoading: false,
        businessContext: null,
        authError:
          error.response?.data?.detail ||
          error.message ||
          'Backend verification failed.',
      });
    }
  },

  // Logout
  logout: async () => {
    try {
      await signOut(auth);

      localStorage.removeItem('auth_token');

      set({
        user: null,
        token: null,
        backendProfile: null,
        businessContext: null,
        isAuthenticated: false,
        isLoading: false,
        authError: null,
      });

    } catch (error) {
      console.error('Logout failed:', error);
      throw error;
    }
  },
}));
