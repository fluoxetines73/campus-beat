import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { router, useSegments, type Href } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { Card, Kind } from '../lib/database.types';
import { categoryLabels, formatDate } from '../lib/format';
import { colors, radius, spacing } from './screen';
import { Artwork, Badge } from './ui';

/**
 * Các màn danh mục và chi tiết dùng chung giữa tab Trang chủ và Thư viện. Giữ nguyên tab
 * hiện tại để nút quay lại trở về đúng nơi người dùng mở.
 */
export function useTabGroup(): '(home)' | '(library)' {
  const segments = useSegments() as string[];
  return segments.includes('(library)') ? '(library)' : '(home)';
}

export function detailHref(group: '(home)' | '(library)', kind: Kind, id: string): Href {
  const path = kind === 'video' ? 'video' : kind === 'article' ? 'article' : 'track';
  return `/${group}/${path}/${id}` as Href;
}

export function listHref(group: '(home)' | '(library)', kind: Kind): Href {
  const path = kind === 'video' ? 'videos' : kind === 'article' ? 'articles' : 'tracks';
  return `/${group}/${path}` as Href;
}

export function useOpenItem() {
  const group = useTabGroup();
  return (kind: Kind, id: string) => router.push(detailHref(group, kind, id));
}

export function VideoCard({ item, onPress, action }: { item: Card; onPress: () => void; action?: ReactNode }) {
  return (
    <View style={styles.videoCard}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Video ${item.title}${item.creator ? `, ${item.creator}` : ''}`}
        accessibilityHint="Mở trang xem video"
        onPress={onPress}
      >
        <View>
          <Artwork uri={item.artwork_url} style={styles.video} icon="smart-display" />
          <View style={styles.playBadge}>
            <MaterialIcons name="play-arrow" size={26} color={colors.accent} />
          </View>
        </View>
      </Pressable>
      <View style={styles.videoMeta}>
        <Pressable accessible={false} onPress={onPress} style={styles.flex}>
          <Text style={styles.title} numberOfLines={2}>{item.title}</Text>
          {item.creator && <Text style={styles.secondary} numberOfLines={1}>{item.creator}</Text>}
        </Pressable>
        {action}
      </View>
    </View>
  );
}

export function TrackRow({
  item,
  onPress,
  playing,
  accessory = 'play',
}: {
  item: Card;
  onPress: () => void;
  playing?: boolean;
  accessory?: 'play' | 'play-filled';
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Bài hát ${item.title}, ${item.creator ?? ''}, Jamendo`}
      accessibilityHint="Phát bài hát"
      accessibilityState={{ selected: !!playing }}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <Artwork uri={item.artwork_url} style={styles.square} icon="music-note" />
      <View style={styles.flex}>
        <Text style={[styles.title, playing && { color: colors.accent }]} numberOfLines={1}>{item.title}</Text>
        <Text style={styles.secondary} numberOfLines={1}>{item.creator} · Jamendo</Text>
      </View>
      <View style={accessory === 'play-filled' ? styles.playFilled : styles.playPlain}>
        <MaterialIcons
          name={playing ? 'equalizer' : 'play-arrow'}
          size={26}
          color={accessory === 'play-filled' ? colors.accent : colors.text}
        />
      </View>
    </Pressable>
  );
}

export function ArticleRow({ item, onPress }: { item: Card; onPress: () => void }) {
  const category = item.category ? categoryLabels[item.category] : null;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Bản tin ${item.title}${category ? `, ${category}` : ''}, đăng ngày ${formatDate(item.published_at)}`}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <Artwork uri={item.artwork_url} style={styles.thumb} icon="article" />
      <View style={styles.flex}>
        {category && <Text style={styles.category}>{category}</Text>}
        <Text style={styles.title} numberOfLines={2}>{item.title}</Text>
        <Text style={styles.secondary}>{formatDate(item.published_at)}</Text>
      </View>
    </Pressable>
  );
}

/** Thẻ bản tin nổi bật ở đầu S05. */
export function ArticleHero({ item, onPress }: { item: Card; onPress: () => void }) {
  const category = item.category ? categoryLabels[item.category] : null;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Bản tin ${item.title}${category ? `, ${category}` : ''}, đăng ngày ${formatDate(item.published_at)}`}
      onPress={onPress}
      style={({ pressed }) => [styles.hero, pressed && styles.pressed]}
    >
      <Artwork uri={item.artwork_url} style={styles.video} icon="article" />
      <Text style={styles.category}>{[category, formatDate(item.published_at)].filter(Boolean).join(' · ')}</Text>
      <Text style={styles.heroTitle}>{item.title}</Text>
    </Pressable>
  );
}

/** Thẻ bản tin có khung dùng ở Trang chủ. */
export function ArticleCard({ item, onPress }: { item: Card; onPress: () => void }) {
  const category = item.category ? categoryLabels[item.category] : null;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Bản tin ${item.title}${category ? `, ${category}` : ''}, đăng ngày ${formatDate(item.published_at)}`}
      onPress={onPress}
      style={({ pressed }) => [styles.framed, pressed && styles.pressed]}
    >
      <Artwork uri={item.artwork_url} style={styles.thumb} icon="article" />
      <View style={[styles.flex, { gap: 6 }]}>
        {category && <Badge label={category} />}
        <Text style={styles.title} numberOfLines={2}>{item.title}</Text>
        <Text style={styles.secondary}>{formatDate(item.published_at)}</Text>
      </View>
    </Pressable>
  );
}

export function Divider() {
  return <View style={styles.divider} />;
}

const styles = StyleSheet.create({
  flex: { flex: 1, gap: 2 },
  pressed: { opacity: 0.7 },
  videoCard: { gap: spacing.sm },
  video: { width: '100%', aspectRatio: 16 / 9, borderRadius: radius },
  playBadge: {
    position: 'absolute',
    left: spacing.md,
    bottom: spacing.md,
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  videoMeta: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  title: { color: colors.text, fontSize: 17, fontWeight: '700' },
  heroTitle: { color: colors.text, fontSize: 22, fontWeight: '700' },
  secondary: { color: colors.muted, fontSize: 14 },
  category: { color: colors.accent, fontSize: 13, fontWeight: '700' },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: 72, paddingVertical: spacing.sm },
  square: { width: 56, height: 56, borderRadius: 8 },
  thumb: { width: 88, height: 76, borderRadius: 10 },
  playPlain: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  playFilled: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hero: { gap: spacing.sm },
  framed: {
    flexDirection: 'row',
    gap: spacing.md,
    padding: 12,
    borderRadius: radius,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  divider: { height: 1, backgroundColor: colors.border },
});
