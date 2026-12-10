import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { randomUUID } from 'expo-crypto';
import type { ImagePickerAsset } from 'expo-image-picker';

import { useAuth } from '../providers/auth';
import { ApiError, callFunction, rpc } from './api';
import type { AdminDetail, Kind, Preview, Status } from './database.types';
import { PAGE_SIZE } from './catalog';
import { supabase } from './supabase';

export const adminKeys = {
  list: (userId: string | null, kind: Kind | null, status: Status | null) => ['admin', userId, 'list', kind, status] as const,
  item: (userId: string | null, id: string) => ['admin', userId, 'item', id] as const,
};

/** A15. */
export function useAdminList(kind: Kind | null, status: Status | null) {
  const { userId } = useAuth();
  return useInfiniteQuery({
    queryKey: adminKeys.list(userId, kind, status),
    enabled: !!userId,
    initialPageParam: null as { at: string; id: string } | null,
    queryFn: ({ pageParam, signal }) =>
      rpc('admin_list_items', { p_kind: kind, p_status: status, p_limit: PAGE_SIZE, p_cursor: pageParam }, signal),
    getNextPageParam: (page) => page.next_cursor,
  });
}

/** A24. Dùng điền biểu mẫu sửa hoặc đọc lại sau xung đột. */
export function useAdminItem(id: string | undefined) {
  const { userId } = useAuth();
  return useQuery({
    queryKey: adminKeys.item(userId, id ?? ''),
    enabled: !!userId && !!id,
    queryFn: ({ signal }) => rpc('admin_get_item', { p_item_id: id! }, signal),
  });
}

const MAX_COVER_BYTES = 5 * 1024 * 1024;
const coverTypes: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };

function base64ToBytes(base64: string): Uint8Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
  return bytes;
}

/**
 * A21. Tải ảnh bìa vào thư mục của tài khoản đang thao tác trong bucket riêng tư. Mỗi lần
 * tải dùng đường dẫn mới, nên tải lại sau khi mất phản hồi không ghi đè ảnh cũ.
 */
export async function uploadCover(asset: ImagePickerAsset, userId: string): Promise<string> {
  if (!supabase) throw new ApiError('not_configured', 'Thiếu cấu hình Supabase.');
  const mimeType = asset.mimeType ?? 'image/jpeg';
  const extension = coverTypes[mimeType];
  if (!extension) throw new ApiError('invalid_input', 'Ảnh phải là JPEG, PNG hoặc WebP.');
  if (!asset.base64) throw new ApiError('invalid_input', 'Không đọc được ảnh đã chọn.');
  const bytes = base64ToBytes(asset.base64);
  if (bytes.byteLength > MAX_COVER_BYTES) throw new ApiError('invalid_input', 'Ảnh vượt quá 5 MB.');

  const path = `${userId}/${randomUUID()}.${extension}`;
  const { error } = await supabase.storage.from('covers').upload(path, bytes, { contentType: mimeType, upsert: false });
  if (error) {
    const status = Number((error as { statusCode?: string }).statusCode);
    throw new ApiError(status === 403 || status === 400 ? 'forbidden' : 'network', error.message, status || null);
  }
  return path;
}

export function previewMedia(url: string) {
  return callFunction<Preview>('admin-preview-media', { method: 'POST', body: { url } });
}

export function addMedia(url: string) {
  return callFunction<AdminDetail>('admin-add-media', { method: 'POST', body: { url } });
}
