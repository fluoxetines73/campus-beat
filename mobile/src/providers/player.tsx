// Trình phát nhạc Jamendo dùng chung cho toàn ứng dụng (S04, S06, thanh thu gọn).
//
// - Hàng đợi là ảnh chụp các bài đã tải lúc bấm phát. Bộ lọc mới hoặc trang tải sau
//   không chen vào thứ tự (TC05).
// - Mỗi bài xin URL phát mới qua A13 ngay trước khi phát. Bài đã gỡ (404) bị bỏ qua,
//   nguồn mất stream (422) báo lỗi nguồn (TC16).
// - Khi video bắt đầu phát, nhạc tạm dừng và chỉ phát tiếp khi người dùng yêu cầu (TC07).

import { createAudioPlayer, setAudioModeAsync, type AudioPlayer, type AudioStatus } from 'expo-audio';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type PropsWithChildren } from 'react';

import { ApiError, callFunction, isApiError } from '../lib/api';
import type { Card } from '../lib/database.types';

export type PlayerPhase = 'idle' | 'loading' | 'ready' | 'ended' | 'error';

type PlayerState = {
  queue: Card[];
  index: number;
  phase: PlayerPhase;
  /** Lý do lỗi hoặc thông báo ngắn, ví dụ đã bỏ qua bài bị gỡ. */
  notice: string | null;
  /** Nhạc đang tạm dừng để nhường video. */
  yieldedToVideo: boolean;
  /** Video trên S03 đang giữ phiên phát: chặn phát nhạc từ mọi điều khiển. */
  videoHolding: boolean;
};

type PlayerContextValue = PlayerState & {
  player: AudioPlayer;
  current: Card | null;
  playQueue: (tracks: Card[], startIndex: number) => void;
  toggle: () => void;
  next: () => void;
  previous: () => void;
  seekTo: (seconds: number) => void;
  /** Video bắt đầu phát: giữ phiên phát và tạm dừng nhạc nếu đang phát. */
  yieldToVideo: () => void;
  /** Rời S03 hoặc video dừng: trả phiên phát, nhạc vẫn chờ người dùng bấm Phát tiếp. */
  releaseVideo: () => void;
  /** Người dùng chọn phát tiếp nhạc sau video. */
  resumeAfterVideo: () => void;
  stop: () => void;
  /** Bỏ các bài vừa bị gỡ khỏi phần chưa phát của hàng đợi. */
  dropItem: (itemId: string) => void;
};

const PlayerContext = createContext<PlayerContextValue | null>(null);

const initialState: PlayerState = {
  queue: [], index: -1, phase: 'idle', notice: null, yieldedToVideo: false, videoHolding: false,
};

export function PlayerProvider({ children }: PropsWithChildren) {
  const player = useMemo(() => createAudioPlayer(null, { updateInterval: 500 }), []);
  const [state, setState] = useState<PlayerState>(initialState);
  const stateRef = useRef(state);
  stateRef.current = state;
  // Mỗi lần chuyển bài tăng token để bỏ qua kết quả A13 của lần chuyển cũ.
  const tokenRef = useRef(0);
  // Android 12+ cấm khởi động foreground service từ nền. Bật điều khiển màn khóa một lần khi
  // người dùng bấm phát; các lần tự chuyển bài sau đó chỉ cập nhật thông tin bài.
  const lockScreenActive = useRef(false);

  useEffect(() => {
    void setAudioModeAsync({
      playsInSilentMode: true,
      shouldPlayInBackground: true,
      interruptionMode: 'doNotMix',
    });
    return () => {
      player.setActiveForLockScreen(false);
      lockScreenActive.current = false;
      player.remove();
    };
  }, [player]);

  const load = useCallback(async (queue: Card[], index: number, auto: boolean, skipped = 0): Promise<void> => {
    const token = ++tokenRef.current;
    if (index < 0 || index >= queue.length) {
      player.pause();
      setState((previous) => ({
        ...previous,
        queue,
        index: Math.min(index, queue.length - 1),
        phase: 'ended',
        notice: skipped > 0 ? 'Đã bỏ qua bài không còn khả dụng. Hết danh sách phát.' : null,
      }));
      return;
    }

    const track = queue[index];
    player.pause();
    setState((previous) => ({ ...previous, queue, index, phase: 'loading', notice: null, yieldedToVideo: false }));

    try {
      const stream = await callFunction<{ audio_url: string; duration_s: number }>('track-stream', {
        method: 'GET',
        query: { item_id: track.id },
      });
      if (token !== tokenRef.current) return;

      player.replace({ uri: stream.audio_url });
      const metadata = {
        title: track.title,
        artist: track.creator ?? 'Jamendo',
        albumTitle: 'Jamendo',
        artworkUrl: track.artwork_url ?? undefined,
      };
      if (lockScreenActive.current) {
        player.updateLockScreenMetadata(metadata);
      } else {
        player.setActiveForLockScreen(true, metadata, { showSeekBackward: false, showSeekForward: false });
        lockScreenActive.current = true;
      }
      player.play();
      setState((previous) => ({
        ...previous,
        phase: 'ready',
        notice: skipped > 0 ? 'Đã bỏ qua bài không còn khả dụng.' : null,
      }));
    } catch (error) {
      if (token !== tokenRef.current) return;
      // Bài đã bị gỡ: bỏ qua và phát bài kế tiếp (TC05).
      if (isApiError(error, 'not_found') || (auto && isApiError(error, 'source_unavailable'))) {
        await load(queue, index + 1, true, skipped + 1);
        return;
      }
      setState((previous) => ({
        ...previous,
        phase: 'error',
        notice: isApiError(error, 'source_unavailable')
          ? 'Nguồn Jamendo của bài này hiện không khả dụng.'
          : error instanceof ApiError && error.kind === 'provider_busy'
            ? 'Jamendo đang bận. Thử lại sau ít phút.'
            : 'Không tải được bài hát. Kiểm tra mạng rồi thử lại.',
      }));
    }
  }, [player]);

  // Hết bài thì chuyển bài kế tiếp. Hết danh sách thì dừng.
  useEffect(() => {
    const subscription = player.addListener('playbackStatusUpdate', (status: AudioStatus) => {
      if (status.didJustFinish) {
        const { queue, index } = stateRef.current;
        void load(queue, index + 1, true);
      }
    });
    return () => subscription.remove();
  }, [player, load]);

  const value = useMemo<PlayerContextValue>(() => ({
    ...state,
    player,
    current: state.index >= 0 ? state.queue[state.index] ?? null : null,
    playQueue: (tracks, startIndex) => {
      const queue = tracks.filter((track) => track.kind === 'track');
      const start = queue.findIndex((track) => track.id === tracks[startIndex]?.id);
      void load(queue, Math.max(start, 0), false);
    },
    toggle: () => {
      const { phase, queue, index, videoHolding } = stateRef.current;
      if (videoHolding) return;
      if (phase === 'error' || phase === 'ended') {
        void load(queue, phase === 'ended' ? 0 : index, false);
      } else if (player.playing) {
        player.pause();
      } else {
        player.play();
        setState((previous) => ({ ...previous, yieldedToVideo: false }));
      }
    },
    next: () => {
      const { queue, index, videoHolding } = stateRef.current;
      if (videoHolding) return;
      void load(queue, index + 1, false);
    },
    previous: () => {
      const { queue, index, videoHolding } = stateRef.current;
      if (videoHolding) return;
      if (player.currentTime > 3 || index <= 0) {
        void player.seekTo(0);
      } else {
        void load(queue, index - 1, false);
      }
    },
    seekTo: (seconds) => void player.seekTo(seconds),
    yieldToVideo: () => {
      const wasPlaying = player.playing;
      if (wasPlaying) player.pause();
      setState((previous) => ({
        ...previous,
        videoHolding: true,
        yieldedToVideo: previous.yieldedToVideo || wasPlaying,
      }));
    },
    releaseVideo: () => {
      setState((previous) => (previous.videoHolding ? { ...previous, videoHolding: false } : previous));
    },
    resumeAfterVideo: () => {
      if (stateRef.current.videoHolding) return;
      player.play();
      setState((previous) => ({ ...previous, yieldedToVideo: false }));
    },
    stop: () => {
      tokenRef.current += 1;
      player.pause();
      player.setActiveForLockScreen(false);
      lockScreenActive.current = false;
      setState(initialState);
    },
    dropItem: (itemId) => {
      setState((previous) => {
        const queue = previous.queue.filter((track, position) => position <= previous.index || track.id !== itemId);
        return { ...previous, queue };
      });
    },
  }), [state, player, load]);

  return <PlayerContext.Provider value={value}>{children}</PlayerContext.Provider>;
}

export function usePlayer(): PlayerContextValue {
  const value = useContext(PlayerContext);
  if (!value) throw new Error('usePlayer phải nằm trong PlayerProvider.');
  return value;
}
