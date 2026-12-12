// S06 · Đang phát: điều khiển, ảnh bài, lưu, nguồn Jamendo và giấy phép của bài.
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useAudioPlayerStatus } from 'expo-audio';
import { router } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type GestureResponderEvent,
  type LayoutChangeEvent,
} from 'react-native';

import { SaveButton } from '../components/save-button';
import { colors, radius, spacing, StackScreen } from '../components/screen';
import { Artwork, Button, EmptyState } from '../components/ui';
import { useItem } from '../lib/catalog';
import { formatDuration } from '../lib/format';
import { usePlayer } from '../providers/player';

export default function PlayerScreen() {
  const { current, player, phase, notice, toggle, next, previous, seekTo, videoHolding, yieldedToVideo } = usePlayer();
  const status = useAudioPlayerStatus(player);
  const detail = useItem(current?.id ?? '');

  if (!current) {
    return (
      <StackScreen title="Đang phát" backIcon="keyboard-arrow-down">
        <EmptyState message="Chưa có bài nào đang phát." action={<Button label="Quay lại" variant="outline" onPress={() => router.back()} />} />
      </StackScreen>
    );
  }

  const media = detail.data?.media;
  const duration = status.duration || media?.duration_s || 0;
  const loading = phase === 'loading' || (status.isBuffering && status.playing);

  return (
    <StackScreen
      title="Đang phát"
      backIcon="keyboard-arrow-down"
      right={<SaveButton itemId={current.id} kind="track" title={current.title} compact />}
    >
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.artBox}>
          <Artwork uri={current.artwork_url} style={styles.art} icon="music-note" label={`Ảnh bài ${current.title}`} />
          <View style={styles.provider}><Text style={styles.providerLabel}>Jamendo</Text></View>
        </View>

        <View style={styles.info}>
          <Text accessibilityRole="header" style={styles.title}>{current.title}</Text>
          <Text style={styles.creator}>{current.creator}</Text>
        </View>

        {(notice || videoHolding) && (
          <Text accessibilityLiveRegion="polite" style={[styles.notice, phase === 'error' && styles.noticeError]}>
            {videoHolding ? 'Nhạc tạm dừng trong khi video đang phát.' : notice}
          </Text>
        )}

        <Button label="Thêm vào playlist" onPress={() => router.push(('/playlists?trackId=' + encodeURIComponent(current.id)) as import('expo-router').Href)} />
        <SeekBar position={status.currentTime} duration={duration} onSeek={seekTo} disabled={phase !== 'ready' || videoHolding} />

        <View style={styles.controls}>
          <Pressable accessibilityRole="button" accessibilityLabel="Bài trước" disabled={videoHolding}
            onPress={previous} style={styles.sideButton}>
            <MaterialIcons name="skip-previous" size={36} color={videoHolding ? colors.border : colors.text} />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={loading ? 'Đang tải' : status.playing ? 'Tạm dừng' : yieldedToVideo ? 'Phát tiếp' : 'Phát'}
            accessibilityState={{ disabled: videoHolding, busy: loading }}
            disabled={videoHolding}
            onPress={toggle}
            style={[styles.mainButton, videoHolding && { opacity: 0.4 }]}
          >
            {loading
              ? <ActivityIndicator color={colors.surface} />
              : <MaterialIcons name={status.playing ? 'pause' : phase === 'error' ? 'refresh' : 'play-arrow'} size={42} color={colors.surface} />}
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel="Bài tiếp theo" disabled={videoHolding}
            onPress={next} style={styles.sideButton}>
            <MaterialIcons name="skip-next" size={36} color={videoHolding ? colors.border : colors.text} />
          </Pressable>
        </View>

        {media && (
          <View style={styles.links}>
            <LinkButton label="Bài gốc trên Jamendo" url={media.source_url} />
            {media.license_url && <LinkButton label="Giấy phép" url={media.license_url} />}
          </View>
        )}
      </ScrollView>
    </StackScreen>
  );
}

function SeekBar({ position, duration, onSeek, disabled }: { position: number; duration: number; onSeek: (seconds: number) => void; disabled: boolean }) {
  const [width, setWidth] = useState(0);
  const progress = duration > 0 ? Math.min(position / duration, 1) : 0;
  const seek = (event: GestureResponderEvent) => {
    if (disabled || width <= 0 || duration <= 0) return;
    onSeek(Math.max(0, Math.min(event.nativeEvent.locationX / width, 1)) * duration);
  };
  const step = (delta: number) => onSeek(Math.max(0, Math.min(position + delta, duration)));

  return (
    <View style={styles.seek}>
      <Pressable
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel="Vị trí phát"
        accessibilityValue={{ text: `${formatDuration(position)} trên ${formatDuration(duration)}` }}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        onAccessibilityAction={(event) => step(event.nativeEvent.actionName === 'increment' ? 10 : -10)}
        onLayout={(event: LayoutChangeEvent) => setWidth(event.nativeEvent.layout.width)}
        onPress={seek}
        style={styles.seekTouch}
      >
        <View style={styles.seekTrack}>
          <View style={[styles.seekFill, { width: `${progress * 100}%` }]} />
        </View>
        <View style={[styles.seekThumb, { left: `${progress * 100}%` }]} />
      </Pressable>
      <View style={styles.times}>
        <Text style={styles.time}>{formatDuration(position)}</Text>
        <Text style={styles.time}>{formatDuration(duration)}</Text>
      </View>
    </View>
  );
}

function LinkButton({ label, url }: { label: string; url: string }) {
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={label}
      accessibilityHint="Mở trong trình duyệt"
      onPress={() => void Linking.openURL(url)}
      style={styles.link}
    >
      <Text style={styles.linkLabel}>{label}</Text>
      <MaterialIcons name="open-in-new" size={18} color={colors.accent} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  content: { paddingBottom: spacing.lg, gap: spacing.md },
  artBox: { backgroundColor: colors.accentSoft, padding: spacing.lg, alignItems: 'center' },
  art: { width: '100%', aspectRatio: 1, borderRadius: radius + 4, maxWidth: 360 },
  provider: {
    position: 'absolute',
    left: spacing.lg + 16,
    bottom: spacing.lg + 16,
    backgroundColor: 'rgba(33,29,26,0.85)',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 8,
  },
  providerLabel: { color: colors.surface, fontWeight: '700' },
  info: { paddingHorizontal: spacing.md, gap: 4 },
  title: { color: colors.text, fontSize: 30, fontWeight: '800' },
  creator: { color: colors.muted, fontSize: 17 },
  notice: { marginHorizontal: spacing.md, color: colors.text, backgroundColor: colors.chip, padding: 12, borderRadius: radius },
  noticeError: { backgroundColor: colors.accentSoft },
  seek: { paddingHorizontal: spacing.md },
  seekTouch: { height: 48, justifyContent: 'center' },
  seekTrack: { height: 4, borderRadius: 2, backgroundColor: colors.border },
  seekFill: { height: 4, borderRadius: 2, backgroundColor: colors.accent },
  seekThumb: { position: 'absolute', width: 16, height: 16, marginLeft: -8, borderRadius: 8, backgroundColor: colors.accent },
  times: { flexDirection: 'row', justifyContent: 'space-between' },
  time: { color: colors.muted, fontSize: 13 },
  controls: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-evenly' },
  sideButton: { width: 56, height: 56, alignItems: 'center', justifyContent: 'center' },
  mainButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  links: { flexDirection: 'row', gap: spacing.sm, paddingHorizontal: spacing.md },
  link: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 52,
    paddingHorizontal: 12,
    borderRadius: radius,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  linkLabel: { color: colors.text, fontSize: 14, fontWeight: '700', flexShrink: 1 },
});
