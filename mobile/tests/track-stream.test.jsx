import { expect, it, jest } from '@jest/globals';
import { act } from 'react';
import { createRoot } from 'test-renderer';

import { callFunction } from '../src/lib/api';
import { PlayerProvider, usePlayer } from '../src/providers/player';

jest.mock('../src/providers/auth', () => ({ useAuth: () => ({ userId: null }) }));
jest.mock('../src/lib/api', () => ({ callFunction: jest.fn() }));
jest.mock('expo-audio', () => ({
  setAudioModeAsync: jest.fn(),
  createAudioPlayer: () => ({
    playing: false, replace: jest.fn(), play: jest.fn(), pause: jest.fn(), setActiveForLockScreen: jest.fn(),
    remove: jest.fn(), addListener: () => ({ remove: jest.fn() }),
  }),
}));

it.each([true, false])('requires explicit playback after video interrupts a pending stream (still focused: %s)', async holding => {
  let current;
  function Controls() {
    current = usePlayer();
    return null;
  }
  let finish;
  callFunction.mockImplementationOnce(() => new Promise(resolve => { finish = resolve; }));
  const root = createRoot();
  await act(async () => root.render(<PlayerProvider><Controls /></PlayerProvider>));
  await act(async () => current.playQueue([{ kind: 'track', id: 'track', title: 'Test' }], 0));
  await act(async () => current.yieldToVideo());
  if (!holding) await act(async () => current.releaseVideo());
  await act(async () => finish({ audio_url: 'https://example.org/audio' }));
  expect(current.player.play).not.toHaveBeenCalled();
  expect(current.yieldedToVideo).toBe(true);
  if (holding) await act(async () => current.releaseVideo());
  await act(async () => current.toggle());
  expect(current.player.play).toHaveBeenCalledTimes(1);
  await act(async () => root.unmount());
});
