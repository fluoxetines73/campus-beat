// A20. Tra lại nguồn và ghi mục mới trong một giao dịch ở RPC nội bộ.
import { HttpError, json, serve, urlFromBody } from '../_shared/http.ts';
import { duplicateError, duplicateGuard } from '../_shared/media.ts';
import { parseSourceUrl, preview } from '../_shared/providers.ts';
import { requireAdmin, serviceClient, userClient } from '../_shared/supabase.ts';

serve('POST', async (request) => {
  const admin = await requireAdmin(request);
  const source = parseSourceUrl(await urlFromBody(request));
  await duplicateGuard(source);
  const verified = await preview(source);

  const inserted = await serviceClient().rpc('internal_add_media', {
    p_user_id: admin.userId,
    p_media: { ...verified.media, title: verified.title, creator: verified.creator, artwork_url: verified.artwork_url },
  });
  if (inserted.error) {
    if (inserted.error.code === 'PT409') {
      throw duplicateError(JSON.parse(inserted.error.details || '{}'));
    }
    if (inserted.error.code === 'PT403') {
      throw new HttpError(403, 'forbidden', 'Tài khoản không có quyền quản trị.');
    }
    throw inserted.error;
  }

  const itemId = (inserted.data as { item_id: string }).item_id;
  const detail = await userClient(admin.accessToken).rpc('admin_get_item', { p_item_id: itemId });
  if (detail.error) throw detail.error;
  return json(detail.data, 201);
});
