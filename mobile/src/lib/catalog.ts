import { useInfiniteQuery, useQuery } from '@tanstack/react-query';

import { rpc } from './api';
import type { Category, Kind } from './database.types';

export const PAGE_SIZE = 20;

export const catalogKeys = {
  home: ['home'] as const,
  list: (kind: Kind, query: string, category: Category | null) => ['catalog', kind, query, category] as const,
  item: (id: string) => ['item', id] as const,
};

export function useHome() {
  return useQuery({ queryKey: catalogKeys.home, queryFn: ({ signal }) => rpc('get_home', {}, signal) });
}

/** A02. Đổi từ khóa hoặc chuyên mục tạo khóa truy vấn mới, nên luôn bắt đầu từ trang đầu. */
export function useCatalog(kind: Kind, query: string, category: Category | null = null) {
  const q = query.trim();
  return useInfiniteQuery({
    queryKey: catalogKeys.list(kind, q, category),
    initialPageParam: null as { at: string; id: string } | null,
    queryFn: ({ pageParam, signal }) =>
      rpc('list_catalog', { p_kind: kind, p_q: q, p_category: category, p_limit: PAGE_SIZE, p_cursor: pageParam }, signal),
    getNextPageParam: (page) => page.next_cursor,
  });
}

/** A03. Mục ẩn hoặc không tồn tại trả ApiError not_found. */
export function useItem(id: string) {
  return useQuery({
    queryKey: catalogKeys.item(id),
    enabled: id !== '',
    queryFn: ({ signal }) => rpc('get_item', { p_item_id: id }, signal),
  });
}
