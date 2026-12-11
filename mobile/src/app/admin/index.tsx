// S12 · Quản lý nội dung: lọc loại và trạng thái, sửa, gỡ và đăng lại từng mục.
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useQueryClient } from '@tanstack/react-query';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import { CatalogList } from '../../components/catalog-list';
import { colors, radius, StackScreen } from '../../components/screen';
import { Artwork, Badge, Button, ChipRow } from '../../components/ui';
import { useAdminList } from '../../lib/admin';
import { errorMessage, isApiError, rpc } from '../../lib/api';
import type { AdminCard, Kind, Status } from '../../lib/database.types';
import { categoryLabels, formatDate } from '../../lib/format';
import { useAuth, useImageHeaders } from '../../providers/auth';
import { usePlayer } from '../../providers/player';

const kindOptions: { value: Kind; label: string }[] = [
  { value: 'article', label: 'Bản tin' },
  { value: 'video', label: 'Video' },
  { value: 'track', label: 'Nhạc' },
];
const statusOptions: { value: Status | null; label: string }[] = [
  { value: null, label: 'Mọi trạng thái' },
  { value: 'published', label: 'Công khai' },
  { value: 'withdrawn', label: 'Đã gỡ' },
];

export default function AdminScreen() {
  const params = useLocalSearchParams<{ kind?: Kind; status?: Status }>();
  const [kind, setKind] = useState<Kind>(params.kind ?? 'article');
  const [status, setStatus] = useState<Status | null>(params.status ?? null);
  const list = useAdminList(kind, status);

  // Hết quyền quản trị: quay về Tài khoản.
  useEffect(() => {
    if (isApiError(list.error, 'forbidden', 'auth_required')) router.replace('/account');
  }, [list.error]);

  return (
    <StackScreen title="Quản lý nội dung">
      <CatalogList
        query={list}
        keyOf={(item) => item.id}
        header={
          <View style={styles.header}>
            <ChipRow label="Loại nội dung" options={kindOptions} value={kind} onChange={setKind} />
            <ChipRow label="Trạng thái" options={statusOptions} value={status} onChange={setStatus} />
            {kind === 'article'
              ? <Button label="Soạn bản tin" icon="add" onPress={() => router.push('/admin/article')} />
              : (
                <Button
                  label={kind === 'video' ? 'Thêm video YouTube' : 'Thêm bài hát Jamendo'}
                  icon="add-link"
                  onPress={() => router.push({ pathname: '/admin/media', params: { kind } })}
                />
              )}
          </View>
        }
        emptyMessage="Không có mục nào với bộ lọc này."
        renderRow={(item) => <AdminRow item={item} />}
        separated={false}
      />
    </StackScreen>
  );
}

function AdminRow({ item }: { item: AdminCard }) {
  const queryClient = useQueryClient();
  const { userId } = useAuth();
  const headers = useImageHeaders();
  const { dropItem } = usePlayer();
  const [busy, setBusy] = useState(false);
  const withdrawn = item.status === 'withdrawn';

  const setItemStatus = async (next: Status) => {
    setBusy(true);
    try {
      await rpc('admin_set_status', { p_item_id: item.id, p_status: next, p_expected_updated_at: item.updated_at });
      if (next === 'withdrawn') dropItem(item.id);
      // Danh mục công khai và Thư viện cần tải lại để phản ánh trạng thái mới.
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['admin', userId] }),
        queryClient.invalidateQueries({ queryKey: ['home'] }),
        queryClient.invalidateQueries({ queryKey: ['catalog'] }),
        queryClient.invalidateQueries({ queryKey: ['item', item.id] }),
        queryClient.invalidateQueries({ queryKey: ['library'] }),
      ]);
    } catch (error) {
      if (isApiError(error, 'forbidden', 'auth_required')) {
        router.replace('/account');
        return;
      }
      Alert.alert(
        isApiError(error, 'conflict') ? 'Mục đã thay đổi' : 'Không cập nhật được',
        isApiError(error, 'conflict')
          ? 'Mục vừa được thay đổi ở phiên khác. Danh sách sẽ tải lại để bạn kiểm tra trước khi thử lại.'
          : errorMessage(error),
      );
      void queryClient.invalidateQueries({ queryKey: ['admin', userId] });
    } finally {
      setBusy(false);
    }
  };

  const confirmWithdraw = () => Alert.alert(
    'Gỡ mục này?',
    `“${item.title}” sẽ không còn hiển thị với khách và người dùng. Bạn có thể đăng lại sau.`,
    [{ text: 'Hủy', style: 'cancel' }, { text: 'Gỡ bài', style: 'destructive', onPress: () => void setItemStatus('withdrawn') }],
  );

  const subtitle = item.kind === 'article'
    ? [item.category ? categoryLabels[item.category] : null, formatDate(item.updated_at)].filter(Boolean).join(' · ')
    : `${item.creator ?? ''} · ${item.kind === 'video' ? 'YouTube' : 'Jamendo'}`;

  return (
    <View style={styles.card}>
      <View style={styles.cardTop}>
        <Artwork uri={item.artwork_url} headers={item.kind === 'article' ? headers : undefined} style={styles.art}
          icon={item.kind === 'video' ? 'smart-display' : item.kind === 'track' ? 'music-note' : 'article'} />
        <View style={styles.cardText}>
          <Text style={styles.title} numberOfLines={2}>{item.title}</Text>
          <Text style={styles.subtitle} numberOfLines={1}>{subtitle}</Text>
          <Badge label={withdrawn ? 'Đã gỡ' : 'Công khai'} tone={withdrawn ? 'muted' : 'accent'} />
        </View>
      </View>
      <View style={styles.actions}>
        {item.kind === 'article' && (
          <Action icon="edit" label="Sửa" disabled={busy}
            onPress={() => router.push({ pathname: '/admin/article', params: { id: item.id } })} />
        )}
        {busy
          ? <ActivityIndicator color={colors.accent} style={styles.action} />
          : withdrawn
            ? <Action icon="add" label="Đăng lại" accent onPress={() => void setItemStatus('published')} />
            : <Action icon="visibility-off" label="Gỡ bài" accent onPress={confirmWithdraw} />}
      </View>
    </View>
  );
}

function Action({ icon, label, onPress, accent, disabled }: {
  icon: 'edit' | 'add' | 'visibility-off';
  label: string;
  onPress: () => void;
  accent?: boolean;
  disabled?: boolean;
}) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} disabled={disabled} onPress={onPress} style={styles.action}>
      <MaterialIcons name={icon} size={20} color={accent ? colors.accent : colors.text} />
      <Text style={[styles.actionLabel, accent && { color: colors.accent }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  header: { gap: 12 },
  card: { borderRadius: radius + 4, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface, overflow: 'hidden' },
  cardTop: { flexDirection: 'row', gap: 12, padding: 12 },
  art: { width: 72, height: 72, borderRadius: 10 },
  cardText: { flex: 1, gap: 4 },
  title: { color: colors.text, fontSize: 17, fontWeight: '700' },
  subtitle: { color: colors.muted, fontSize: 13 },
  actions: { flexDirection: 'row', borderTopWidth: 1, borderTopColor: colors.border },
  action: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, minHeight: 48 },
  actionLabel: { color: colors.text, fontSize: 15, fontWeight: '600' },
});
