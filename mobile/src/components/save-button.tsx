import { router } from 'expo-router';
import { Alert, StyleSheet, Text, View } from 'react-native';

import { errorMessage, isApiError } from '../lib/api';
import type { Kind } from '../lib/database.types';
import { useSavedState, useSaveMutation } from '../lib/library';
import { useAuth } from '../providers/auth';
import { colors, IconButton } from './screen';
import { Button } from './ui';

const saveLabels: Record<Kind, string> = { video: 'Lưu video', track: 'Lưu bài hát', article: 'Lưu bản tin' };

/**
 * Nút Lưu dùng chung (S03, S06, S11). Khách bấm Lưu được chuyển tới đăng nhập kèm yêu cầu
 * chờ. Trạng thái Đã lưu chỉ hiện sau phản hồi A05.
 */
export function SaveButton({ itemId, kind, title = '', compact }: { itemId: string; kind: Kind; title?: string; compact?: boolean }) {
  const { userId, session, setPendingSave } = useAuth();
  const state = useSavedState(itemId);
  const mutation = useSaveMutation();
  const saved = !!userId && state.data?.saved === true;
  const busy = mutation.isPending || (!!userId && state.isPending);

  if (userId && state.isError) {
    const retry = () => void state.refetch();
    return compact
      ? <IconButton icon="refresh" label="Thử tải lại trạng thái lưu" onPress={retry} />
      : <Button label="Thử tải lại trạng thái lưu" variant="outline" onPress={retry} />;
  }

  const onPress = () => {
    if (session === undefined) return;
    if (!userId) {
      setPendingSave({ itemId, kind, title });
      router.push('/auth/sign-in');
      return;
    }
    mutation.mutate(
      { itemId, save: !saved },
      {
        // Nút thu gọn trên thanh tiêu đề không có chỗ hiện lỗi, nên báo bằng hộp thoại.
        onError: (error) => {
          if (!compact) return;
          Alert.alert(
            saved ? 'Chưa bỏ lưu được' : 'Chưa lưu được',
            isApiError(error, 'not_found') ? 'Mục này không còn khả dụng nên không thể lưu.' : errorMessage(error),
          );
        },
      },
    );
  };

  const failed = mutation.isError;
  const unavailable = failed && isApiError(mutation.error, 'not_found');
  const label = saved ? 'Đã lưu' : failed && !unavailable ? 'Thử lưu lại' : saveLabels[kind];

  if (compact) {
    return (
      <IconButton
        icon={saved ? 'bookmark' : 'bookmark-border'}
        color={saved ? colors.accent : colors.text}
        label={saved ? 'Bỏ lưu' : saveLabels[kind]}
        disabled={busy}
        onPress={onPress}
      />
    );
  }

  return (
    <View style={styles.container}>
      <Button
        label={label}
        icon={saved ? 'bookmark' : 'bookmark-border'}
        variant="outline"
        busy={busy}
        onPress={onPress}
        accessibilityHint={saved ? 'Bấm để bỏ lưu khỏi Thư viện' : undefined}
      />
      {failed && (
        <Text accessibilityLiveRegion="polite" style={styles.error}>
          {unavailable ? 'Mục này không còn khả dụng nên không thể lưu.' : errorMessage(mutation.error)}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 6 },
  error: { color: colors.danger, fontSize: 14 },
});
