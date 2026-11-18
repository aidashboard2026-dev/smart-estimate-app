
import React, { useEffect } from 'react';
import { useAuthStore } from '../../stores/authStore';
import { LoginPage } from './LoginPage';

interface AuthGateProps {
  children: React.ReactNode;
}

export const AuthGate: React.FC<AuthGateProps> = ({ children }) => {
  const {
    initializeAuth,
    isAuthenticated,
    isLoading,
    backendProfile,
  } = useAuthStore();

  useEffect(() => {
    return initializeAuth();
  }, [initializeAuth]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="text-center">
          <div className="w-10 h-10 border-2 border-slate-700 border-t-indigo-500 rounded-full animate-spin mx-auto" />
          <p className="text-slate-400 text-sm mt-4">
            Checking authentication...
          </p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || !backendProfile) {
    return <LoginPage />;
  }

  return <>{children}</>;
};

export default AuthGate;
