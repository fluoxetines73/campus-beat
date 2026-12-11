import type { InfiniteData, UseInfiniteQueryResult } from '@tanstack/react-query';
import type { ReactElement } from 'react';
import { ActivityIndicator, FlatList, RefreshControl, StyleSheet, View } from 'react-native';

import type { Page } from '../lib/database.types';
import { Divider } from './cards';
import { colors, spacing } from './screen';
import { Button, EmptyState, ErrorState, Loading } from './ui';

type Props<T> = {
  query: UseInfiniteQueryResult<InfiniteData<Page<T>>>;
  keyOf: (row: T) => string;
  renderRow: (row: T, index: number) => ReactElement;
  header?: ReactElement;
  /** Hiển thị khi danh sách rỗng; có từ khóa thì kèm nút xóa tìm kiếm. */
  emptyMessage: string;
  onClearSearch?: () => void;
  separated?: boolean;
  bottomInset?: number;
};

export function CatalogList<T>({
  query,
  keyOf,
  renderRow,
  header,
  emptyMessage,
  onClearSearch,
  separated = true,
  bottomInset = 0,
}: Props<T>) {
  const rows = query.data?.pages.flatMap((page) => page.rows) ?? [];
  // Lỗi khi tải trang sau giữ các hàng đã tải và hiện nút thử lại ở cuối danh sách.
  const nextPageFailed = query.isFetchNextPageError;

  let empty: ReactElement | undefined;
  if (query.isPending) empty = <Loading />;
  else if (query.isError && !nextPageFailed) empty = <ErrorState error={query.error} onRetry={() => void query.refetch()} />;
  else if (rows.length === 0) {
    empty = (
      <EmptyState
        message={emptyMessage}
        action={onClearSearch && <Button label="Xóa tìm kiếm" variant="outline" onPress={onClearSearch} />}
      />
    );
  }

  return (
    <FlatList
      data={rows}
      keyExtractor={keyOf}
      renderItem={({ item, index }) => renderRow(item, index)}
      ListHeaderComponent={header}
      ListHeaderComponentStyle={styles.header}
      ListEmptyComponent={empty}
      ItemSeparatorComponent={separated ? Divider : () => <View style={{ height: spacing.lg }} />}
      contentContainerStyle={[styles.content, { paddingBottom: spacing.lg + bottomInset }]}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      onEndReachedThreshold={0.4}
      onEndReached={() => {
        if (query.hasNextPage && !query.isFetchingNextPage && !nextPageFailed) void query.fetchNextPage();
      }}
      refreshControl={
        <RefreshControl
          refreshing={query.isRefetching && !query.isFetchingNextPage}
          onRefresh={() => void query.refetch()}
          colors={[colors.accent]}
        />
      }
      ListFooterComponent={
        query.isFetchingNextPage
          ? <ActivityIndicator style={styles.footer} color={colors.accent} accessibilityLabel="Đang tải thêm" />
          : nextPageFailed
            ? <ErrorState message="Không tải được trang tiếp theo." onRetry={() => void query.fetchNextPage()} />
            : undefined
      }
    />
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: spacing.md },
  header: { gap: spacing.md, paddingBottom: spacing.md },
  footer: { paddingVertical: spacing.lg },
});
