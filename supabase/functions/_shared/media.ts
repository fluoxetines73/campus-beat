import { HttpError } from './http.ts';
import type { SourceRef } from './providers.ts';
import { serviceClient } from './supabase.ts';

type Existing = { item_id?: string; status?: string };

export function duplicateError(existing: Existing): HttpError {
  return new HttpError(409, 'duplicate_media', 'Mục đã có trong danh mục', {
    item_id: existing.item_id ?? null,
    status: existing.status ?? null,
  });
}

/** Báo 409 kèm ID quản trị nếu nguồn và ID đã có trong danh mục. */
export async function duplicateGuard(source: SourceRef): Promise<void> {
  const { data, error } = await serviceClient().rpc('internal_find_media', {
    p_provider: source.provider,
    p_external_id: source.externalId,
  });
  if (error) throw error;
  if (data) throw duplicateError(data as Existing);
}
