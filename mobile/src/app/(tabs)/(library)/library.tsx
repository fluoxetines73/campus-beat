// S10 · Thư viện: bốn bộ lọc, mục đã lưu của tài khoản đang đăng nhập, Bỏ lưu.
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CatalogList } from '../../../components/catalog-list';
import { useOpenItem } from '../../../components/cards';
import { colors, radius, spacing } from '../../../components/screen';
import { Artwork, Button, ChipRow, EmptyState, Loading } from '../../../components/ui';
import type { Kind, Saved } from '../../../lib/database.types';
import { categoryLabels, kindLabels, withdrawnLabels } from '../../../lib/format';
import { useLibrary, useSaveMutation } from '../../../lib/library';
import { useAuth } from '../../../providers/auth';
import { usePlayer } from '../../../providers/player';

const filters: { value: Kind | null; label: string }[] = [
  { value: null, label: 'Tất cả' },
  { value: 'video', label: 'Video' },
  { value: 'track', label: 'Nhạc' },
  { value: 'article', label: 'Bản tin' },
];

export default function LibraryScreen() {
  const { session, userId } = useAuth();
  const [kind, setKind] = useState<Kind | null>(null);
  const library = useLibrary(kind);
  const openItem = useOpenItem();
  const { playQueue } = usePlayer();

  const rows = library.data?.pages.flatMap((page) => page.rows) ?? [];
  // Hàng đợi nhạc từ Thư viện chỉ gồm bài còn công khai, bỏ qua bản tin và video xen giữa.
  const playableTracks = rows.flatMap((row) => (row.kind === 'track' && row.item ? [row.item] : []));

  const open = (row: Saved) => {
    if (!row.item) return;
    if (row.kind === 'track') {
      playQueue(playableTracks, playableTracks.findIndex((track) => track.id === row.item_id));
    } else {
      openItem(row.kind, row.item_id);
    }
  };

  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
      <Text accessibilityRole="header" style={styles.title}>Thư viện</Text>
      <Button label="Bản tin ngoại tuyến" onPress={() => router.push('/offline' as import('expo-router').Href)} />
      {session === undefined && <Loading />}
      {session === null && (
        <EmptyState
          message="Đăng nhập để lưu video, bài hát và bản tin, rồi mở lại tại đây."
          action={<Button label="Đăng nhập hoặc đăng ký" onPress={() => router.push('/auth/sign-in')} />}
        />
      )}
      {userId && <Button label="Playlist của tôi" onPress={() => router.push('/playlists' as import('expo-router').Href)} />}
      {userId && (
        <CatalogList
          key={userId}
          query={library}
          keyOf={(row) => row.item_id}
          header={<ChipRow label="Lọc Thư viện" options={filters} value={kind} onChange={setKind} />}
          emptyMessage={kind ? `Chưa lưu ${kindLabels[kind].toLowerCase()} nào.` : 'Chưa có mục nào được lưu.'}
          renderRow={(row) => <SavedRow row={row} onOpen={() => open(row)} />}
        />
      )}
    </SafeAreaView>
  );
}

function SavedRow({ row, onOpen }: { row: Saved; onOpen: () => void }) {
  const mutation = useSaveMutation();
  const unsave = () => mutation.mutate({ itemId: row.item_id, save: false });

  if (!row.item) {
    return (
      <View style={styles.withdrawn} accessible accessibilityLabel={withdrawnLabels[row.kind]}>
        <MaterialIcons name="visibility-off" size={22} color={colors.muted} />
        <Text style={styles.withdrawnText}>{withdrawnLabels[row.kind]}</Text>
        <UnsaveButton busy={mutation.isPending} onPress={unsave} />
      </View>
    );
  }

  const item = row.item;
  const subtitle = [kindLabels[row.kind], item.category ? categoryLabels[item.category] : item.creator]
    .filter(Boolean).join(' · ');
  return (
    <View style={styles.row}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${kindLabels[row.kind]} ${item.title}`}
        accessibilityHint={row.kind === 'track' ? 'Phát bài hát' : 'Mở nội dung'}
        onPress={onOpen}
        style={styles.rowMain}
      >
        <Artwork uri={item.artwork_url} style={styles.art}
          icon={row.kind === 'video' ? 'smart-display' : row.kind === 'track' ? 'music-note' : 'article'} />
        <View style={styles.rowText}>
          <Text style={styles.rowTitle} numberOfLines={2}>{item.title}</Text>
          <Text style={styles.rowSubtitle} numberOfLines={1}>{subtitle}</Text>
        </View>
      </Pressable>
      <UnsaveButton busy={mutation.isPending} onPress={unsave} />
      {mutation.isError && <Text style={styles.error}>Không bỏ lưu được. Thử lại.</Text>}
    </View>
  );
}

function UnsaveButton({ busy, onPress }: { busy: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Bỏ lưu"
      accessibilityState={{ busy }}
      disabled={busy}
      onPress={onPress}
      style={styles.unsave}
    >
      {busy ? <ActivityIndicator color={colors.accent} /> : <Text style={styles.unsaveLabel}>Bỏ lưu</Text>}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  title: { color: colors.text, fontSize: 28, fontWeight: '700', marginTop: spacing.md, marginHorizontal: spacing.md, marginBottom: spacing.sm },
  row: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', paddingVertical: spacing.sm },
  rowMain: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 64 },
  art: { width: 64, height: 64, borderRadius: 10 },
  rowText: { flex: 1, gap: 2 },
  rowTitle: { color: colors.text, fontSize: 17, fontWeight: '700' },
  rowSubtitle: { color: colors.muted, fontSize: 14 },
  unsave: { minWidth: 72, minHeight: 48, alignItems: 'center', justifyContent: 'center' },
  unsaveLabel: { color: colors.accent, fontSize: 14, fontWeight: '700' },
  withdrawn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingLeft: spacing.md,
    marginVertical: spacing.sm,
    borderRadius: radius,
    backgroundColor: colors.chip,
  },
  withdrawnText: { flex: 1, color: colors.muted, fontSize: 15 },
  error: { width: '100%', color: colors.danger, fontSize: 13 },
});
