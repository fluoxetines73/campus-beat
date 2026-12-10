import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useAudioPlayerStatus } from 'expo-audio';
import { router } from 'expo-router';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { usePlayer } from '../providers/player';
import { colors, radius, spacing } from './screen';
import { Artwork } from './ui';

/** Thanh phát thu gọn nằm trên thanh tab. Bấm để mở S06. */
export function MiniPlayer() {
  const { current, player, phase, toggle, next, videoHolding, yieldedToVideo } = usePlayer();
  const status = useAudioPlayerStatus(player);
  if (!current) return null;

  const loading = phase === 'loading' || (phase === 'ready' && status.isBuffering && status.playing);
  const progress = status.duration > 0 ? Math.min(status.currentTime / status.duration, 1) : 0;
  const subtitle = videoHolding
    ? 'Tạm dừng khi video đang phát'
    : phase === 'error'
      ? 'Nguồn không khả dụng'
      : phase === 'ended'
        ? 'Đã hết danh sách phát'
        : `${current.creator ?? ''} · Jamendo`;

  return (
    <View style={styles.wrapper}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Đang phát ${current.title}. Mở màn Đang phát`}
        onPress={() => router.push('/player')}
        style={styles.bar}
      >
        <Artwork uri={current.artwork_url} style={styles.art} icon="music-note" />
        <View style={styles.text}>
          <Text style={styles.title} numberOfLines={1}>{current.title}</Text>
          <Text style={styles.subtitle} numberOfLines={1}>{subtitle}</Text>
        </View>
        {loading
          ? <ActivityIndicator color={colors.surface} style={styles.control} accessibilityLabel="Đang tải bài hát" />
          : (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={status.playing ? 'Tạm dừng' : yieldedToVideo ? 'Phát tiếp' : 'Phát'}
              accessibilityState={{ disabled: videoHolding }}
              disabled={videoHolding}
              onPress={toggle}
              style={[styles.control, videoHolding && styles.disabled]}
            >
              <MaterialIcons name={status.playing ? 'pause' : 'play-arrow'} size={30} color={colors.surface} />
            </Pressable>
          )}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Bài tiếp theo"
          accessibilityState={{ disabled: videoHolding }}
          disabled={videoHolding}
          onPress={next}
          style={[styles.control, videoHolding && styles.disabled]}
        >
          <MaterialIcons name="skip-next" size={28} color={colors.surface} />
        </Pressable>
        <View style={styles.track} accessible={false}>
          <View style={[styles.progress, { width: `${progress * 100}%` }]} />
        </View>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { paddingHorizontal: spacing.sm, paddingBottom: spacing.sm, backgroundColor: 'transparent' },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingLeft: 10,
    paddingVertical: 8,
    borderRadius: radius,
    backgroundColor: colors.dark,
    overflow: 'hidden',
  },
  art: { width: 44, height: 44, borderRadius: 6 },
  text: { flex: 1 },
  title: { color: colors.surface, fontSize: 15, fontWeight: '700' },
  subtitle: { color: '#D9CCC5', fontSize: 13 },
  control: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  disabled: { opacity: 0.4 },
  track: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 3, backgroundColor: '#4A3E39' },
  progress: { height: 3, backgroundColor: colors.accent },
});
