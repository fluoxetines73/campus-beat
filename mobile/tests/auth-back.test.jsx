import { expect, it, jest } from '@jest/globals';
import { act, useEffect } from 'react';
import { BackHandler } from 'react-native';
import { createRoot } from 'test-renderer';

import SignInScreen from '../src/app/auth/sign-in';
import { useFocusEffect } from 'expo-router';
import { useAuth } from '../src/providers/auth';

jest.mock('expo-router', () => ({ useFocusEffect: jest.fn() }));
jest.mock('../src/providers/auth', () => ({ useAuth: jest.fn() }));
jest.mock('../src/lib/auth-flow', () => ({ useCancelAuth: jest.fn(), useCompleteAuth: jest.fn() }));
jest.mock('../src/lib/supabase', () => ({}));
jest.mock('@expo/vector-icons/MaterialIcons', () => 'Icon');
jest.mock('../src/components/ui', () => ({ Button: 'Button', Chip: 'Chip', Field: 'Field' }));
jest.mock('../src/components/screen', () => ({ StackScreen: 'Screen', spacing: {}, colors: {}, radius: 1 }));

it('clears the pending save on Android Back and lets navigation handle the pop', async () => {
  useFocusEffect.mockImplementation(function useMockFocus(effect) { useEffect(effect, [effect]); });
  const setPendingSave = jest.fn();
  useAuth.mockReturnValue({ pendingSave: { title: 'Bản tin' }, setPendingSave });
  const remove = jest.fn();
  const listener = jest.spyOn(BackHandler, 'addEventListener').mockReturnValue({ remove });
  const root = createRoot();
  try {
    await act(async () => root.render(<SignInScreen />));
    expect(setPendingSave).not.toHaveBeenCalled();
    const back = listener.mock.calls.find(([event]) => event === 'hardwareBackPress');
    expect(back).toBeDefined();
    expect(back[1]()).toBe(false);
    expect(setPendingSave).toHaveBeenCalledWith(null);
    await act(async () => root.unmount());
    expect(remove).toHaveBeenCalled();
  } finally {
    listener.mockRestore();
  }
});
