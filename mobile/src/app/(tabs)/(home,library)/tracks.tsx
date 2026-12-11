// S04 · Danh mục nhạc. Bấm một bài để phát từ bài đó tới hết các bài đã tải.
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { CatalogList } from '../../../components/catalog-list';
import { TrackRow } from '../../../components/cards';
import { colors, radius, spacing, StackScreen } from '../../../components/screen';
import { Artwork, SearchField } from '../../../components/ui';
import { useCatalog } from '../../../lib/catalog';
import type { Card } from '../../../lib/database.types';
import { useDebounced } from '../../../lib/hooks';
import { usePlayer } from '../../../providers/player';

export default function TracksScreen() {
  const [text, setText] = useState('');
  const query = useDebounced(text);
  const catalog = useCatalog('track', query);
  const { playQueue, current } = usePlayer();
  const rows = catalog.data?.pages.flatMap((page) => page.rows) ?? [];
  const featured = !query.trim() ? rows[0] : undefined;

  return (
    <StackScreen title="Nhạc">
      <CatalogList
        query={catalog}
        keyOf={(item) => item.id}
        header={
          <View style={styles.header}>
            <SearchField value={text} onChange={setText} placeholder="Tìm tên bài hoặc nghệ sĩ" />
            {featured && <Featured item={featured} onPlay={() => playQueue(rows, 0)} />}
            {rows.length > 0 && <Text accessibilityRole="header" style={styles.heading}>Danh sách bài hát</Text>}
          </View>
        }
        emptyMessage={query.trim() ? `Không có bài hát phù hợp với “${query.trim()}”.` : 'Chưa có bài hát.'}
        onClearSearch={query.trim() ? () => setText('') : undefined}
        renderRow={(item, index) => (
          <TrackRow item={item} playing={current?.id === item.id} onPress={() => playQueue(rows, index)} />
        )}
      />
    </StackScreen>
  );
}

function Featured({ item, onPlay }: { item: Card; onPlay: () => void }) {
  return (
    <View style={styles.featured}>
      <View style={styles.featuredText}>
        <Text style={styles.featuredLabel}>Mới thêm</Text>
        <Text style={styles.featuredTitle} numberOfLines={2}>{item.title}</Text>
        <Text style={styles.featuredCreator} numberOfLines={1}>{item.creator}</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Phát ${item.title}`}
          onPress={onPlay}
          style={styles.featuredPlay}
        >
          <MaterialIcons name="play-arrow" size={30} color={colors.surface} />
        </Pressable>
      </View>
      <Artwork uri={item.artwork_url} style={styles.featuredArt} icon="music-note" />
    </View>
  );
}

const styles = StyleSheet.create({
  header: { gap: spacing.md },
  heading: { color: colors.text, fontSize: 20, fontWeight: '700', marginTop: spacing.sm },
  featured: {
    flexDirection: 'row',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius + 4,
    backgroundColor: colors.dark,
  },
  featuredText: { flex: 1, gap: 6 },
  featuredLabel: { color: '#E8DCD6', fontSize: 13, fontWeight: '600' },
  featuredTitle: { color: colors.surface, fontSize: 24, fontWeight: '800' },
  featuredCreator: { color: '#E8DCD6', fontSize: 14 },
  featuredPlay: {
    marginTop: spacing.sm,
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  featuredArt: { width: 116, height: 116, borderRadius: radius },
});
