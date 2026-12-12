// S11 · Đọc bản tin: bìa, ngày, tiêu đề, toàn văn, đơn vị và nguồn nếu có.
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { storeArticle } from '../../../../lib/offline';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useLocalSearchParams } from 'expo-router';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { SaveButton } from '../../../../components/save-button';
import { colors, spacing, StackScreen } from '../../../../components/screen';
import { Artwork, Button, ErrorState, Loading } from '../../../../components/ui';
import { isApiError } from '../../../../lib/api';
import { useItem } from '../../../../lib/catalog';
import { categoryLabels, formatDateTime } from '../../../../lib/format';

export default function ArticleScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const item = useItem(id);
  const detail = item.data;
  const client = useQueryClient();
  const download = useMutation({ mutationFn: storeArticle, networkMode: 'always', onSuccess: () => client.invalidateQueries({ queryKey: ['downloads'] }) });
  const article = detail?.article;

  return (
    <StackScreen title="Bản tin" right={detail && <SaveButton itemId={detail.id} title={detail.title} kind="article" compact />}>
      {item.isPending && <Loading />}
      {item.isError && (
        isApiError(item.error, 'not_found')
          ? <ErrorState message="Bản tin đã được gỡ hoặc không tồn tại." />
          : <ErrorState error={item.error} onRetry={() => void item.refetch()} />
      )}
      {detail && article && (
        <ScrollView contentContainerStyle={{ paddingBottom: spacing.lg }}>
          <Artwork uri={detail.artwork_url} style={styles.cover} icon="article" label={`Ảnh bìa ${detail.title}`} />
          <View style={styles.body}>
            <Text style={styles.meta}>
              {[detail.category ? categoryLabels[detail.category] : null, formatDateTime(detail.published_at)]
                .filter(Boolean).join(' · ')}
            </Text>
            <Text accessibilityRole="header" style={styles.title}>{detail.title}</Text>
            <Button label={download.isSuccess ? "Đã tải về máy" : "Tải để đọc ngoại tuyến"} busy={download.isPending} onPress={() => download.mutate(detail)} />
            {download.isError && <Text>Tải xuống thất bại. Hãy thử lại.</Text>}
            <Text selectable style={styles.text}>{article.body}</Text>
            {article.organization && <Text style={styles.organization}>{article.organization}</Text>}
            {article.source_url && (
              <Pressable
                accessibilityRole="link"
                accessibilityLabel="Xem thông báo gốc"
                accessibilityHint="Mở trong trình duyệt"
                onPress={() => void Linking.openURL(article.source_url!)}
                style={styles.source}
              >
                <Text style={styles.sourceLabel}>Xem thông báo gốc</Text>
                <MaterialIcons name="open-in-new" size={20} color={colors.accent} />
              </Pressable>
            )}
            <SaveButton itemId={detail.id} title={detail.title} kind="article" />
          </View>
        </ScrollView>
      )}
    </StackScreen>
  );
}

const styles = StyleSheet.create({
  cover: { width: '100%', aspectRatio: 16 / 9 },
  body: { padding: spacing.md, gap: 12 },
  meta: { color: colors.muted, fontSize: 14 },
  title: { color: colors.text, fontSize: 26, fontWeight: '800' },
  text: { color: colors.text, fontSize: 16, lineHeight: 25 },
  organization: { color: colors.muted, fontSize: 14 },
  source: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 52,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  sourceLabel: { color: colors.accent, fontSize: 16, fontWeight: '700' },
});
