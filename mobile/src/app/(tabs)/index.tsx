import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, Screen } from '../../components/screen';
import { fetchHome } from '../../lib/catalog';
import type { Card, HomeFeed } from '../../lib/database.types';
import { supabase } from '../../lib/supabase';

const sections = [
  { key: 'videos', title: 'Video mới thêm' },
  { key: 'tracks', title: 'Nhạc mới thêm' },
  { key: 'articles', title: 'Bản tin mới đăng' },
] as const;

type FeedState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; data: HomeFeed };

export default function HomeScreen() {
  const [feed, setFeed] = useState<FeedState>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!supabase) return;
    const controller = new AbortController();

    void fetchHome(controller.signal).then(
      (data) => { if (!controller.signal.aborted) setFeed({ status: 'ready', data }); },
      () => { if (!controller.signal.aborted) setFeed({ status: 'error' }); },
    );

    return () => controller.abort();
  }, [attempt]);

  return (
    <Screen title="CampusBeat">
      {!supabase && <Text style={styles.secondary}>Hãy cấu hình Supabase theo README để tải danh mục.</Text>}
      {supabase && feed.status === 'loading' && (
        <ActivityIndicator color={colors.accent} accessibilityLabel="Đang tải danh mục" />
      )}
      {supabase && feed.status === 'error' && (
        <View style={styles.section}>
          <Text accessibilityLiveRegion="polite" style={styles.secondary}>Không tải được danh mục.</Text>
          <Pressable accessibilityRole="button" style={styles.retry} onPress={() => {
            setFeed({ status: 'loading' });
            setAttempt((number) => number + 1);
          }}>
            <Text style={styles.retryLabel}>Thử lại</Text>
          </Pressable>
        </View>
      )}
      {feed.status === 'ready' && sections.map(({ key, title }) => (
        <View key={key} style={styles.section}>
          <Text accessibilityRole="header" style={styles.sectionTitle}>{title}</Text>
          {feed.data[key].length === 0
            ? <Text style={styles.secondary}>Chưa có nội dung.</Text>
            : feed.data[key].map((item) => <CatalogCard key={item.id} item={item} />)}
        </View>
      ))}
    </Screen>
  );
}

function CatalogCard({ item }: { item: Card }) {
  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>{item.title}</Text>
      {item.creator && <Text style={styles.secondary}>{item.creator}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: 10 },
  sectionTitle: { color: colors.text, fontSize: 19, fontWeight: '700' },
  secondary: { color: colors.muted, fontSize: 15 },
  card: { padding: 16, gap: 4, backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1, borderRadius: 14 },
  cardTitle: { color: colors.text, fontSize: 16, fontWeight: '600' },
  retry: { alignSelf: 'flex-start', justifyContent: 'center', minHeight: 48, paddingHorizontal: 16, backgroundColor: colors.accent, borderRadius: 10 },
  retryLabel: { color: colors.surface, fontWeight: '700' },
});
