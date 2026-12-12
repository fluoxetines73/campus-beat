// S14 · Thêm liên kết YouTube hoặc Jamendo: dán URL, xem trước rồi thêm vào danh mục.
import { useQueryClient } from '@tanstack/react-query';
import { router, useLocalSearchParams } from 'expo-router';
import { useRef, useState } from 'react';
import { Alert, KeyboardAvoidingView, ScrollView, StyleSheet, Text, View } from 'react-native';

import { colors, radius, spacing, StackScreen } from '../../components/screen';
import { Artwork, Button, ChipRow, Field } from '../../components/ui';
import { addMedia, previewMedia } from '../../lib/admin';
import { ApiError, errorMessage, isApiError } from '../../lib/api';
import type { Preview } from '../../lib/database.types';
import { formatDurationLong } from '../../lib/format';
import { useAuth } from '../../providers/auth';

type Source = 'video' | 'track';
const sourceOptions: { value: Source; label: string }[] = [
  { value: 'video', label: 'Video YouTube' },
  { value: 'track', label: 'Bài hát Jamendo' },
];

type Duplicate = { itemId: string | null; withdrawn: boolean };

export default function AddMediaScreen() {
  const params = useLocalSearchParams<{ kind?: Source }>();
  const [source, setSource] = useState<Source>(params.kind === 'track' ? 'track' : 'video');
  const [url, setUrl] = useState('');
  const [preview, setPreview] = useState<(Preview & { url: string }) | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [duplicate, setDuplicate] = useState<Duplicate | null>(null);
  const [busy, setBusy] = useState<'preview' | 'add' | null>(null);
  const queryClient = useQueryClient();
  const { userId } = useAuth();

  const previewRequest = useRef(0);

  // Đổi URL xóa bản xem trước cũ.
  const changeUrl = (text: string) => {
    previewRequest.current += 1;
    setBusy((previous) => previous === 'preview' ? null : previous);
    setUrl(text);
    setPreview(null);
    setError(null);
    setDuplicate(null);
  };

  const handleError = (caught: unknown) => {
    if (isApiError(caught, 'forbidden', 'auth_required')) {
      router.replace('/account');
      return;
    }
    if (caught instanceof ApiError && caught.kind === 'duplicate_media') {
      setDuplicate({ itemId: (caught.extra.item_id as string) ?? null, withdrawn: caught.extra.status === 'withdrawn' });
      setError(caught.extra.status === 'withdrawn'
        ? 'Mục này đã có trong danh mục nhưng đang bị gỡ. Bạn có thể đăng lại ở Quản lý nội dung.'
        : 'Mục này đã có trong danh mục.');
      return;
    }
    if (caught instanceof ApiError && (caught.kind === 'invalid_input' || caught.kind === 'source_unavailable')) {
      setError(caught.message);
      return;
    }
    setError(errorMessage(caught));
  };

  const runPreview = async () => {
    if (busy === 'add') return;
    const request = ++previewRequest.current;
    const trimmed = url.trim();
    if (!/^https:\/\//i.test(trimmed)) {
      setError('Hãy dán liên kết bắt đầu bằng https://');
      return;
    }
    setBusy('preview');
    setError(null);
    setDuplicate(null);
    try {
      const result = await previewMedia(trimmed);
      if (request !== previewRequest.current) return;
      setPreview({ ...result, url: trimmed });
      if (result.kind !== source) setSource(result.kind);
    } catch (caught) {
      if (request === previewRequest.current) handleError(caught);
    } finally {
      if (request === previewRequest.current) setBusy(null);
    }
  };

  const add = async () => {
    if (!preview || preview.url !== url.trim() || busy) return;
    setBusy('add');
    setError(null);
    try {
      const detail = await addMedia(preview.url);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['admin', userId] }),
        queryClient.invalidateQueries({ queryKey: ['home'] }),
        queryClient.invalidateQueries({ queryKey: ['catalog'] }),
      ]);
      Alert.alert('Đã thêm vào danh mục', detail.title);
      router.back();
    } catch (caught) {
      // Nếu lần thêm trước đã ghi nhưng mất phản hồi, lần thử lại báo trùng: mở S12 để đối chiếu.
      handleError(caught);
    } finally {
      setBusy(null);
    }
  };

  return (
    <StackScreen title="Thêm liên kết">
      <KeyboardAvoidingView behavior="height" style={styles.flex}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <ChipRow label="Nguồn" options={sourceOptions} value={source} onChange={(value) => { setSource(value); changeUrl(''); }} />
          <Field
            label="URL nguồn"
            value={url}
            onChangeText={changeUrl}
            error={error}
            placeholder={source === 'video' ? 'https://www.youtube.com/watch?v=…' : 'https://www.jamendo.com/track/…'}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="url"
            returnKeyType="go"
            onSubmitEditing={() => void runPreview()}
          />
          {duplicate?.itemId && (
            <Button
              label={duplicate.withdrawn ? 'Mở mục đã gỡ để đăng lại' : 'Xem trong Quản lý nội dung'}
              variant="outline"
              onPress={() => router.replace({
                pathname: '/admin',
                params: { kind: source, status: duplicate.withdrawn ? 'withdrawn' : 'published' },
              })}
            />
          )}
          <Button label="Xem trước" variant="outline" busy={busy === 'preview'} disabled={!url.trim() || !!busy}
            onPress={() => void runPreview()} />

          {preview && (
            <View style={styles.preview} accessible accessibilityLabel={`Xem trước: ${preview.title}, ${preview.creator}`}>
              <Artwork uri={preview.artwork_url} style={preview.kind === 'video' ? styles.videoArt : styles.trackArt}
                icon={preview.kind === 'video' ? 'smart-display' : 'music-note'} />
              <View style={styles.previewText}>
                <Text style={styles.provider}>{preview.media.provider === 'youtube' ? 'YouTube' : 'Jamendo'}</Text>
                <Text style={styles.previewTitle}>{preview.title}</Text>
                <Text style={styles.secondary}>{preview.creator}</Text>
                {preview.media.duration_s ? <Text style={styles.secondary}>{formatDurationLong(preview.media.duration_s)}</Text> : null}
              </View>
            </View>
          )}

          {preview && (
            <Button label="Thêm vào danh mục" busy={busy === 'add'} disabled={!!busy} onPress={() => void add()} />
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </StackScreen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { padding: spacing.md, gap: spacing.md, paddingBottom: spacing.lg * 3 },
  preview: {
    gap: 12,
    padding: 12,
    borderRadius: radius + 4,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  videoArt: { width: '100%', aspectRatio: 16 / 9, borderRadius: radius },
  trackArt: { width: 120, height: 120, borderRadius: radius },
  previewText: { gap: 4 },
  provider: { color: colors.accent, fontSize: 13, fontWeight: '700' },
  previewTitle: { color: colors.text, fontSize: 20, fontWeight: '800' },
  secondary: { color: colors.muted, fontSize: 14 },
});
