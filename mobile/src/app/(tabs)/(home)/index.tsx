// S01 · Trang chủ.
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { router } from 'expo-router';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ArticleCard, Divider, TrackRow, VideoCard, listHref, useOpenItem, useTabGroup } from '../../../components/cards';
import { colors, spacing } from '../../../components/screen';
import { EmptyState, ErrorState, Loading } from '../../../components/ui';
import { useHome } from '../../../lib/catalog';
import type { Card, Kind } from '../../../lib/database.types';
import { usePlayTracks } from '../../../providers/player-actions';

const sections: { key: 'videos' | 'tracks' | 'articles'; kind: Kind; title: string }[] = [
  { key: 'videos', kind: 'video', title: 'Video mới thêm' },
  { key: 'tracks', kind: 'track', title: 'Nhạc mới thêm' },
  { key: 'articles', kind: 'article', title: 'Bản tin mới đăng' },
];

export default function HomeScreen() {
  const home = useHome();
  const group = useTabGroup();
  const openItem = useOpenItem();
  const playTracks = usePlayTracks();

  const renderItem = (item: Card, index: number, items: Card[]) => {
    if (item.kind === 'video') return <VideoCard item={item} onPress={() => openItem('video', item.id)} />;
    if (item.kind === 'track') {
      return <TrackRow item={item} accessory="play-filled" onPress={() => playTracks(items, index)} />;
    }
    return <ArticleCard item={item} onPress={() => openItem('article', item.id)} />;
  };

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl refreshing={home.isRefetching} onRefresh={() => void home.refetch()} colors={[colors.accent]} />
        }
      >
        <View style={styles.brand}>
          <View style={styles.logo} accessible={false}>
            <MaterialIcons name="graphic-eq" size={30} color={colors.surface} />
          </View>
          <View>
            <Text accessibilityRole="header" style={styles.appName}>CampusBeat</Text>
            <Text style={styles.tagline}>Dành cho sinh viên Bách khoa</Text>
          </View>
        </View>

        {home.isPending && <Loading label="Đang tải danh mục" />}
        {home.isError && <ErrorState error={home.error} onRetry={() => void home.refetch()} />}
        {home.data && sections.map(({ key, kind, title }, sectionIndex) => (
          <View key={key} style={styles.section}>
            {sectionIndex > 0 && <Divider />}
            <View style={styles.sectionHeader}>
              <Text accessibilityRole="header" style={styles.sectionTitle}>{title}</Text>
              <Pressable
                accessibilityRole="link"
                accessibilityLabel={`Xem tất cả ${title.toLowerCase()}`}
                onPress={() => router.push(listHref(group, kind))}
                style={styles.seeAll}
              >
                <Text style={styles.seeAllLabel}>Xem tất cả</Text>
              </Pressable>
            </View>
            {home.data[key].length === 0
              ? <EmptyState message="Chưa có nội dung." />
              : home.data[key].map((item, index, items) => (
                <View key={item.id}>{renderItem(item, index, items)}</View>
              ))}
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.md, paddingBottom: spacing.lg * 2, gap: spacing.lg },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: spacing.sm },
  logo: {
    width: 52,
    height: 52,
    borderRadius: 14,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  appName: { color: colors.text, fontSize: 28, fontWeight: '800' },
  tagline: { color: colors.muted, fontSize: 14 },
  section: { gap: 12 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  sectionTitle: { color: colors.text, fontSize: 21, fontWeight: '700', flexShrink: 1 },
  seeAll: { minHeight: 48, justifyContent: 'center', paddingLeft: spacing.md },
  seeAllLabel: { color: colors.accent, fontSize: 14, fontWeight: '700' },
});
