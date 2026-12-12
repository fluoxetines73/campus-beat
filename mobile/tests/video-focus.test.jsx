import { expect, it, jest } from '@jest/globals';
import { act, useEffect } from 'react';
import { createRoot } from 'test-renderer';

import { PlayerProvider, usePlayer } from '../src/providers/player';

jest.mock('../src/providers/auth', () => ({ useAuth: () => ({ userId: null }) }));
jest.mock('../src/lib/api', () => ({}));
jest.mock('expo-audio', () => ({
  setAudioModeAsync: jest.fn(),
  createAudioPlayer: () => ({
    playing: false, addListener: () => ({ remove: jest.fn() }), setActiveForLockScreen: jest.fn(), remove: jest.fn(),
  }),
}));

it('keeps the video session until the focused screen releases it', async () => {
  let current;
  function FocusedScreen() {
    current = usePlayer();
    const { releaseVideo } = current;
    useEffect(() => () => releaseVideo(), [releaseVideo]);
    return null;
  }
  const root = createRoot();
  await act(async () => root.render(<PlayerProvider><FocusedScreen /></PlayerProvider>));
  await act(async () => current.yieldToVideo());
  expect(current.videoHolding).toBe(true);
  await act(async () => current.releaseVideo());
  expect(current.videoHolding).toBe(false);
  await act(async () => root.unmount());
});
