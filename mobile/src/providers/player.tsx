import { recordPlayback } from '../lib/history';
import { useAuth } from './auth';
// Trình phát nhạc Jamendo dùng chung cho toàn ứng dụng (S04, S06, thanh thu gọn).
//
// - Hàng đợi là ảnh chụp các bài đã tải lúc bấm phát. Bộ lọc mới hoặc trang tải sau
//   không chen vào thứ tự (TC05).
// - Mỗi bài xin URL phát mới qua A13 ngay trước khi phát. Bài đã gỡ (404) bị bỏ qua,
//   nguồn mất stream (422) báo lỗi nguồn (TC16).
// - Khi video bắt đầu phát, nhạc tạm dừng và chỉ phát tiếp khi người dùng yêu cầu (TC07).

import { createAudioPlayer, setAudioModeAsync, type AudioPlayer, type AudioStatus } from 'expo-audio';
import {
  createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, type PropsWithChildren,
} from 'react';

import { ApiError, callFunction } from '../lib/api';
import type { Card } from '../lib/database.types';
import {
  buildQueue, dropUpcoming, isPastEnd, loadErrorNotice, previousAction, shouldSkip, skipNotice, toggleAction,
  type QueuePhase,
} from '../lib/queue';

export type PlayerPhase = QueuePhase;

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
  const { userId } = useAuth();
  const lastRecorded = useRef('');
  const player = useMemo(() => createAudioPlayer(null, { updateInterval: 500 }), []);
  const [state, setState] = useState<PlayerState>(initialState);
  // Trình xử lý sự kiện và listener của trình phát đọc trạng thái mới nhất qua ref.
  const stateRef = useRef(state);
  useLayoutEffect(() => {
    stateRef.current = state;
  }, [state]);
  // Mỗi lần chuyển bài tăng token để bỏ qua kết quả A13 của lần chuyển cũ.
  const tokenRef = useRef(0);
  // Một video bắt đầu trong khi lấy URL sẽ hủy ý định tự phát của lần tải đó.
  const videoSession = useRef(0);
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

  const load = useCallback(async (queue: Card[], startIndex: number, startAuto: boolean): Promise<void> => {
    if (stateRef.current.videoHolding) return;
    const videoAtStart = videoSession.current;
    const token = ++tokenRef.current;
    let index = startIndex;
    let auto = startAuto;
    let skipped = 0;
    // Bài đã bị gỡ (hoặc mất nguồn khi tự chuyển bài) bị bỏ qua, vòng lặp thử bài kế tiếp (TC05, TC16).
    for (;;) {
      if (isPastEnd(queue, index)) {
        player.pause();
        const endIndex = index;
        const notice = skipNotice(skipped, true);
        setState((previous) => ({
          ...previous,
          queue,
          index: Math.min(endIndex, queue.length - 1),
          phase: 'ended',
          notice,
        }));
        return;
      }

      const track = queue[index];
      const trackIndex = index;
      player.pause();
      setState((previous) => ({ ...previous, queue, index: trackIndex, phase: 'loading', notice: null, yieldedToVideo: false }));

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
        const interrupted = videoAtStart !== videoSession.current;
        if (!interrupted) player.play();
        const notice = skipNotice(skipped, false);
        setState((previous) => ({ ...previous, phase: 'ready', notice, yieldedToVideo: interrupted }));
        return;
      } catch (error) {
        if (token !== tokenRef.current) return;
        const kind = error instanceof ApiError ? error.kind : null;
        if (!shouldSkip(kind, auto)) {
          setState((previous) => ({ ...previous, phase: 'error', notice: loadErrorNotice(kind) }));
          return;
        }
        index += 1;
        auto = true;
        skipped += 1;
      }
    }
  }, [player]);

  // Hết bài thì chuyển bài kế tiếp. Hết danh sách thì dừng.
  useEffect(() => {
    const subscription = player.addListener('playbackStatusUpdate', (status: AudioStatus) => {
      const { queue, index, phase } = stateRef.current;
      const item = queue[index];
      const stamp = userId + ':' + tokenRef.current;
      if (status.playing && phase === 'ready' && userId && item && lastRecorded.current !== stamp) {
        lastRecorded.current = stamp;
        recordPlayback(userId, item);
      }
      if (status.didJustFinish) {
        const { queue, index } = stateRef.current;
        void load(queue, index + 1, true);
      }
    });
    return () => subscription.remove();
  }, [player, load, userId]);

  const releaseVideo = useCallback(() => {
    setState((previous) => (previous.videoHolding ? { ...previous, videoHolding: false } : previous));
  }, []);

  const value = useMemo<PlayerContextValue>(() => ({
    ...state,
    player,
    current: state.index >= 0 ? state.queue[state.index] ?? null : null,
    playQueue: (tracks, startIndex) => {
      const { queue, start } = buildQueue(tracks, startIndex);
      void load(queue, start, false);
    },
    toggle: () => {
      const { phase, queue, index, videoHolding } = stateRef.current;
      const action = toggleAction(phase, index, player.playing, videoHolding);
      if (action.type === 'load') {
        void load(queue, action.index, false);
      } else if (action.type === 'pause') {
        player.pause();
      } else if (action.type === 'play') {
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
      if (previousAction(player.currentTime, index) === 'restart') {
        void player.seekTo(0);
      } else {
        void load(queue, index - 1, false);
      }
    },
    seekTo: (seconds) => void player.seekTo(seconds),
    yieldToVideo: () => {
      videoSession.current += 1;
      const wasPlaying = player.playing;
      if (wasPlaying) player.pause();
      setState((previous) => ({
        ...previous,
        videoHolding: true,
        yieldedToVideo: previous.yieldedToVideo || wasPlaying,
      }));
    },
    releaseVideo,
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
      setState((previous) => ({ ...previous, queue: dropUpcoming(previous.queue, previous.index, itemId) }));
    },
  }), [state, player, load, releaseVideo]);

  return <PlayerContext.Provider value={value}>{children}</PlayerContext.Provider>;
}

export function usePlayer(): PlayerContextValue {
  const value = useContext(PlayerContext);
  if (!value) throw new Error('usePlayer phải nằm trong PlayerProvider.');
  return value;
}
