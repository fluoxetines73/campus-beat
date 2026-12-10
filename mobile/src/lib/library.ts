import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useAuth } from '../providers/auth';
import { rpc } from './api';
import type { Kind } from './database.types';
import { PAGE_SIZE } from './catalog';

/** A22. Trạng thái lưu của một mục với tài khoản đang đăng nhập. */
export function useSavedState(itemId: string) {
  const { userId } = useAuth();
  return useQuery({
    queryKey: ['saved-state', userId, itemId],
    enabled: !!userId,
    queryFn: ({ signal }) => rpc('get_saved_state', { p_item_id: itemId }, signal),
  });
}

/** A04. Thư viện theo loại, sắp xếp theo thời điểm lưu giảm dần. */
export function useLibrary(kind: Kind | null) {
  const { userId } = useAuth();
  return useInfiniteQuery({
    queryKey: ['library', userId, kind],
    enabled: !!userId,
    initialPageParam: null as { at: string; id: string } | null,
    queryFn: ({ pageParam, signal }) =>
      rpc('list_saved', { p_kind: kind, p_limit: PAGE_SIZE, p_cursor: pageParam }, signal),
    getNextPageParam: (page) => page.next_cursor,
  });
}

/** A05/A06. Chỉ cập nhật giao diện thành Đã lưu sau khi máy chủ phản hồi. */
export function useSaveMutation() {
  const queryClient = useQueryClient();
  const { userId } = useAuth();
  return useMutation({
    mutationFn: async ({ itemId, save }: { itemId: string; save: boolean }) =>
      save
        ? rpc('save_item', { p_item_id: itemId })
        : rpc('unsave_item', { p_item_id: itemId }),
    onSuccess: (result) => {
      queryClient.setQueryData(['saved-state', userId, result.item_id], {
        item_id: result.item_id,
        saved: result.saved,
        saved_at: 'saved_at' in result ? result.saved_at : null,
      });
      void queryClient.invalidateQueries({ queryKey: ['library', userId] });
    },
  });
}
