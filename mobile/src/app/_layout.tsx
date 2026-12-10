import { QueryClient, QueryClientProvider, focusManager, onlineManager } from '@tanstack/react-query';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

import { colors } from '../components/screen';
import { isApiError } from '../lib/api';
import { supabase } from '../lib/supabase';
import { AuthProvider } from '../providers/auth';
import { PlayerProvider } from '../providers/player';

onlineManager.setOnline(true);

function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        // Không thử lại lỗi nghiệp vụ như 404 hoặc thiếu quyền.
        retry: (count, error) => count < 2 && !isApiError(error, 'not_found', 'forbidden', 'auth_required', 'invalid_input'),
      },
      mutations: { retry: false },
    },
  });
}

export default function RootLayout() {
  const [queryClient] = useState(createQueryClient);

  useEffect(() => {
    const client = supabase;
    const updateState = (state: typeof AppState.currentState) => {
      focusManager.setFocused(state === 'active');
      if (!client) return;
      if (state === 'active') void client.auth.startAutoRefresh();
      else void client.auth.stopAutoRefresh();
    };
    updateState(AppState.currentState);
    const subscription = AppState.addEventListener('change', updateState);
    return () => {
      subscription.remove();
      void client?.auth.stopAutoRefresh();
    };
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <PlayerProvider>
          <StatusBar style="dark" />
          <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="player" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
          </Stack>
        </PlayerProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}
