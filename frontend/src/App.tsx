
import React from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'sonner';
import { AppLayout } from './components/layout/AppLayout';
import { AuthGate } from './components/auth/AuthGate';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

export const App: React.FC = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthGate>
        <AppLayout />
      </AuthGate>

      <Toaster position="top-right" richColors theme="dark" closeButton />
    </QueryClientProvider>
  );
};

export default App;
