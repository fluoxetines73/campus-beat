import { recordPlayback } from '../../../../lib/history';
import { useAuth } from '../../../../providers/auth';
// S03 · Chi tiết video. Mục 404 dừng trước khi nạp IFrame. Rời màn hoặc xuống nền thì hủy player.
import { useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { AppState, ScrollView, StyleSheet, Text, View } from 'react-native';

import { SaveButton } from '../../../../components/save-button';
import { colors, spacing, StackScreen } from '../../../../components/screen';
import { Button, ErrorState, Loading } from '../../../../components/ui';
import { YouTubePlayer, type YouTubeErrorKind, type YouTubeState } from '../../../../components/youtube-player';
import { isApiError } from '../../../../lib/api';
import { useItem } from '../../../../lib/catalog';
import { usePlayer } from '../../../../providers/player';

const errorMessages: Record<YouTubeErrorKind, string> = {
  not_embeddable: 'Chủ video không cho phép phát trong ứng dụng khác.',
  not_found: 'Video không tồn tại hoặc không còn truy cập được trên YouTube.',
  identity: 'YouTube từ chối nhận diện ứng dụng (mã 153). Hãy báo nhóm phát triển.',
  playback: 'Video gặp lỗi khi phát.',
  network: 'Không tải được trình phát YouTube. Kiểm tra mạng rồi thử lại.',
};

export default function VideoScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { userId } = useAuth();
  const item = useItem(id);
  const { yieldToVideo, releaseVideo } = usePlayer();
  const [active, setActive] = useState(true);
  const [attempt, setAttempt] = useState(0);
  const [videoState, setVideoState] = useState<YouTubeState | 'loading'>('loading');
  const [error, setError] = useState<{ kind: YouTubeErrorKind; code: number | null } | null>(null);

  // Rời màn: hủy IFrame và trả phiên phát cho nhạc.
  useFocusEffect(useCallback(() => {
    setActive(true);
    return () => {
      setActive(false);
      releaseVideo();
    };
  }, [releaseVideo]));

  // Xuống nền: dừng và hủy IFrame.
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state !== 'active') {
        setActive(false);
        releaseVideo();
      }
    });
    return () => subscription.remove();
  }, [releaseVideo]);

  const onState = (state: YouTubeState) => {
    setVideoState(state);
    if (state === 'playing') {
      setError(null);
      if (userId && item.data) recordPlayback(userId, item.data);
      yieldToVideo();
    } else if (state === 'paused' || state === 'ended') {
      releaseVideo();
    }
  };

  const reload = () => {
    setError(null);
    setVideoState('loading');
    setActive(true);
    setAttempt((value) => value + 1);
  };

  const detail = item.data;
  const media = detail?.media;

  return (
    <StackScreen title="Video">
      {item.isPending && <Loading />}
      {item.isError && (
        isApiError(item.error, 'not_found')
          ? <ErrorState message="Video đã được gỡ hoặc không tồn tại." />
          : <ErrorState error={item.error} onRetry={() => void item.refetch()} />
      )}
      {detail && media?.provider === 'youtube' && (
        <ScrollView contentContainerStyle={{ paddingBottom: spacing.lg }}>
          {active
            ? (
              <YouTubePlayer
                key={attempt}
                videoId={media.external_id}
                title={detail?.title ?? ''}
                onReady={() => setVideoState('unstarted')}
                onStateChange={onState}
                onError={(kind, code) => {
                  setError({ kind, code });
                  releaseVideo();
                }}
              />
            )
            : (
              <View style={styles.stopped}>
                <Text style={styles.stoppedText}>Video đã dừng.</Text>
              </View>
            )}

          <View style={styles.body}>
            {error && (
              <View style={styles.error} accessibilityLiveRegion="polite">
                <Text style={styles.errorText}>
                  {errorMessages[error.kind]}{error.code !== null && error.kind !== 'identity' ? ` (mã ${error.code})` : ''}
                </Text>
                <Button label="Thử lại" icon="refresh" variant="outline" onPress={reload} />
              </View>
            )}
            {!active && !error && <Button label="Phát lại video" icon="play-arrow" variant="outline" onPress={reload} />}
            {videoState === 'loading' && active && !error && <Text style={styles.secondary}>Đang tải trình phát…</Text>}

            <Text accessibilityRole="header" style={styles.title}>{detail.title}</Text>
            <Text style={styles.secondary}>{detail.creator} · YouTube</Text>
            <SaveButton itemId={detail.id} title={detail.title} kind="video" />
          </View>
        </ScrollView>
      )}
    </StackScreen>
  );
}

const styles = StyleSheet.create({
  body: { padding: spacing.md, gap: 12 },
  title: { color: colors.text, fontSize: 24, fontWeight: '800' },
  secondary: { color: colors.muted, fontSize: 15 },
  stopped: { width: '100%', aspectRatio: 16 / 9, backgroundColor: colors.dark, alignItems: 'center', justifyContent: 'center' },
  stoppedText: { color: colors.surface, fontSize: 16 },
  error: { gap: spacing.sm, padding: spacing.md, borderRadius: 12, backgroundColor: colors.accentSoft },
  errorText: { color: colors.text, fontSize: 15 },
});
