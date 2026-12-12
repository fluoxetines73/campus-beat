// S13 · Soạn hoặc sửa bản tin. Lỗi bắt buộc hiện sát trường, ghi lỗi vẫn giữ biểu mẫu.
import { useQueryClient } from '@tanstack/react-query';
import { randomUUID } from 'expo-crypto';
import * as ImagePicker from 'expo-image-picker';
import { router, useLocalSearchParams } from 'expo-router';
import { useRef, useState } from 'react';
import { Alert, Image, KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { colors, radius, spacing, StackScreen } from '../../components/screen';
import { Artwork, Button, ChipRow, ErrorState, Field, Loading } from '../../components/ui';
import { uploadCover, useAdminItem } from '../../lib/admin';
import { ApiError, errorMessage, isApiError, rpc } from '../../lib/api';
import type { AdminDetail, Category } from '../../lib/database.types';
import { categories, categoryLabels } from '../../lib/format';
import { useAuth, useImageHeaders } from '../../providers/auth';

type Form = {
  title: string;
  category: Category | null;
  body: string;
  organization: string;
  sourceUrl: string;
};
type Errors = Partial<Record<keyof Form | 'cover' | 'form', string>>;

const empty: Form = { title: '', category: null, body: '', organization: '', sourceUrl: '' };
const categoryOptions = categories.map((value) => ({ value: value as Category | null, label: categoryLabels[value] }));

function validate(form: Form, hasCover: boolean): Errors {
  const errors: Errors = {};
  if (!hasCover) errors.cover = 'Hãy chọn ảnh bìa.';
  if (!form.title.trim()) errors.title = 'Hãy nhập tiêu đề.';
  else if (form.title.trim().length > 160) errors.title = 'Tiêu đề tối đa 160 ký tự.';
  if (!form.category) errors.category = 'Hãy chọn chuyên mục.';
  if (!form.body.trim()) errors.body = 'Hãy nhập nội dung toàn văn.';
  else if (form.body.trim().length > 20000) errors.body = 'Nội dung tối đa 20.000 ký tự.';
  if (form.organization.trim().length > 160) errors.organization = 'Tên đơn vị tối đa 160 ký tự.';
  const url = form.sourceUrl.trim();
  if (url && (!/^https:\/\/[^\s/]+/i.test(url) || url.length > 2048)) errors.sourceUrl = 'Liên kết phải bắt đầu bằng https://';
  return errors;
}

const fieldErrors: Record<string, keyof Errors> = {
  title: 'title',
  category: 'category',
  body: 'body',
  cover_path: 'cover',
  organization: 'organization',
  source_url: 'sourceUrl',
};

function formFrom(detail: AdminDetail | undefined): Form {
  if (!detail) return empty;
  return {
    title: detail.title,
    category: detail.category,
    body: detail.article?.body ?? '',
    organization: detail.article?.organization ?? '',
    sourceUrl: detail.article?.source_url ?? '',
  };
}

export default function ArticleEditorScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const existing = useAdminItem(id);

  if (id && existing.isPending) return <StackScreen title="Sửa bản tin"><Loading /></StackScreen>;
  if (id && existing.isError && !existing.data) {
    return (
      <StackScreen title="Sửa bản tin">
        <ErrorState error={existing.error} onRetry={() => void existing.refetch()} />
      </StackScreen>
    );
  }
  // Biểu mẫu khởi tạo một lần từ dữ liệu đã tải; lần tải lại nền không ghi đè nội dung đang nhập.
  return <ArticleEditor id={id} initial={existing.data} reload={async () => (await existing.refetch({ throwOnError: true })).data} />;
}

function ArticleEditor({ id, initial, reload }: {
  id: string | undefined;
  initial: AdminDetail | undefined;
  reload: () => Promise<AdminDetail | undefined>;
}) {
  const editing = !!id;
  const { userId } = useAuth();
  const headers = useImageHeaders();
  const queryClient = useQueryClient();

  // UUID sinh trước và dùng lại khi gửi lặp, để A16 nhận ra lần tạo trùng.
  const [itemId] = useState(() => id ?? randomUUID());
  const [form, setForm] = useState<Form>(() => formFrom(initial));
  const [version, setVersion] = useState<string | null>(initial?.updated_at ?? null);
  const [coverPath, setCoverPath] = useState<string | null>(initial?.cover_path ?? null);
  const [picked, setPicked] = useState<ImagePicker.ImagePickerAsset | null>(null);
  const uploaded = useRef<{ uri: string; path: string } | null>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState<'upload' | 'save' | null>(null);

  const fill = (detail: AdminDetail) => {
    setForm(formFrom(detail));
    setCoverPath(detail.cover_path);
    setVersion(detail.updated_at);
    setPicked(null);
  };

  const set = <K extends keyof Form>(key: K) => (value: Form[K]) => {
    setForm((previous) => ({ ...previous, [key]: value }));
    setErrors((previous) => ({ ...previous, [key]: undefined, form: undefined }));
  };

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [16, 9],
      quality: 0.8,
      base64: true,
    });
    if (result.canceled || !result.assets[0]) return;
    const asset = result.assets[0];
    if (asset.fileSize && asset.fileSize > 5 * 1024 * 1024) {
      setErrors((previous) => ({ ...previous, cover: 'Ảnh vượt quá 5 MB.' }));
      return;
    }
    setPicked(asset);
    setErrors((previous) => ({ ...previous, cover: undefined }));
  };

  const submit = async () => {
    const nextErrors = validate(form, !!picked || !!coverPath);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0 || !userId || busy) return;

    try {
      // Tải ảnh mới nếu có. Ảnh đã tải thành công thì dùng lại đường dẫn khi gửi lại biểu mẫu.
      let cover = coverPath!;
      if (picked) {
        if (uploaded.current?.uri === picked.uri) {
          cover = uploaded.current.path;
        } else {
          setBusy('upload');
          cover = await uploadCover(picked, userId);
          uploaded.current = { uri: picked.uri, path: cover };
        }
      }

      setBusy('save');
      const detail = await rpc('admin_write_article', {
        p_mode: editing ? 'edit' : 'create',
        p_item_id: itemId,
        p_article: {
          title: form.title.trim(),
          category: form.category!,
          body: form.body.trim(),
          cover_path: cover,
          organization: form.organization.trim() || null,
          source_url: form.sourceUrl.trim() || null,
        },
        p_expected_updated_at: editing ? version : null,
      });

      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['admin', userId] }),
        queryClient.invalidateQueries({ queryKey: ['home'] }),
        queryClient.invalidateQueries({ queryKey: ['catalog'] }),
        queryClient.invalidateQueries({ queryKey: ['item', detail.id] }),
      ]);
      Alert.alert(editing ? 'Đã lưu thay đổi' : 'Đã đăng bản tin', detail.title);
      router.back();
    } catch (error) {
      handleError(error);
    } finally {
      setBusy(null);
    }
  };

  const handleError = (error: unknown) => {
    if (isApiError(error, 'forbidden', 'auth_required')) {
      Alert.alert('Không có quyền', 'Tài khoản không còn quyền quản trị.');
      router.replace('/account');
      return;
    }
    if (isApiError(error, 'conflict')) {
      // Giữ biểu mẫu, mời tải lại phiên bản mới trước khi tiếp tục (TC18).
      setErrors({ form: 'Bản tin đã được thay đổi ở phiên khác. Nội dung bạn nhập vẫn được giữ.' });
      Alert.alert('Bản tin đã thay đổi', 'Tải lại phiên bản mới nhất? Nội dung đang nhập sẽ được thay bằng bản đã lưu.', [
        { text: 'Giữ biểu mẫu', style: 'cancel' },
        {
          text: 'Tải lại',
          onPress: async () => {
            try {
              const fresh = await reload();
              if (fresh) {
                fill(fresh);
                setErrors({});
              }
            } catch (reloadError) {
              setErrors({ form: errorMessage(reloadError) });
            }
          },
        },
      ]);
      return;
    }
    if (error instanceof ApiError && error.kind === 'invalid_input' && error.detail && fieldErrors[error.detail]) {
      setErrors({ [fieldErrors[error.detail]]: 'Giá trị không hợp lệ.' });
      return;
    }
    setErrors({ form: error instanceof ApiError && error.kind === 'invalid_input' ? error.message : errorMessage(error) });
  };

  const coverPreview = picked
    ? <Image source={{ uri: picked.uri }} style={styles.cover} accessibilityLabel="Ảnh bìa đã chọn" />
    : coverPath
      ? <Artwork uri={`/functions/v1/admin-cover?item_id=${itemId}`} headers={headers} style={styles.cover} label="Ảnh bìa hiện tại" />
      : null;

  return (
    <StackScreen title={editing ? 'Sửa bản tin' : 'Soạn bản tin'}>
      <KeyboardAvoidingView behavior="height" style={styles.flex}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.field}>
            <Text style={styles.label}>Ảnh bìa *</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={coverPreview ? 'Đổi ảnh bìa' : 'Chọn ảnh bìa'}
              onPress={() => void pickImage()}
              disabled={!!busy}
              style={[styles.coverBox, !!errors.cover && styles.coverError]}
            >
              {coverPreview ?? <Text style={styles.coverHint}>Chọn ảnh từ thư viện máy</Text>}
              {coverPreview && <View style={styles.coverButton}><Text style={styles.coverButtonLabel}>Đổi ảnh bìa</Text></View>}
            </Pressable>
            {errors.cover && <Text accessibilityLiveRegion="polite" style={styles.error}>{errors.cover}</Text>}
          </View>

          <Field label="Tiêu đề" required value={form.title} onChangeText={set('title')} error={errors.title} maxLength={160} />

          <View style={styles.field}>
            <Text style={styles.label}>Chuyên mục *</Text>
            <ChipRow label="Chuyên mục" options={categoryOptions} value={form.category} onChange={set('category')} />
            {errors.category && <Text accessibilityLiveRegion="polite" style={styles.error}>{errors.category}</Text>}
          </View>

          <Field label="Nội dung toàn văn" required multiline value={form.body} onChangeText={set('body')}
            error={errors.body} maxLength={20000} placeholder="Ghi rõ thời gian, địa điểm và hạn nộp nếu có" />
          <Field label="Đơn vị cung cấp thông tin" value={form.organization} onChangeText={set('organization')}
            error={errors.organization} maxLength={160} />
          <Field label="Liên kết gốc" value={form.sourceUrl} onChangeText={set('sourceUrl')} error={errors.sourceUrl}
            placeholder="https://example.org/thong-bao" autoCapitalize="none" keyboardType="url" />

          {errors.form && <Text accessibilityLiveRegion="assertive" style={styles.formError}>{errors.form}</Text>}
          <Button
            label={busy === 'upload' ? 'Đang tải ảnh…' : busy === 'save' ? 'Đang lưu…' : editing ? 'Lưu thay đổi' : 'Đăng bài'}
            busy={!!busy}
            onPress={() => void submit()}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </StackScreen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { padding: spacing.md, gap: spacing.md, paddingBottom: spacing.lg * 3 },
  field: { gap: 6 },
  label: { color: colors.text, fontSize: 14, fontWeight: '700' },
  coverBox: {
    width: '100%',
    aspectRatio: 16 / 7,
    borderRadius: radius,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  coverError: { borderColor: colors.danger },
  cover: { width: '100%', height: '100%' },
  coverHint: { color: colors.muted, fontSize: 15 },
  coverButton: {
    position: 'absolute',
    right: 12,
    bottom: 12,
    backgroundColor: colors.surface,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
  },
  coverButtonLabel: { color: colors.text, fontWeight: '700' },
  error: { color: colors.danger, fontSize: 14 },
  formError: { color: colors.danger, fontSize: 15 },
});
