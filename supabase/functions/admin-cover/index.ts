// A18. Ảnh bìa của bản tin ở cả hai trạng thái, chỉ cho quản trị viên.
import { itemIdFromQuery, serve } from '../_shared/http.ts';
import { coverResponse, requireAdmin } from '../_shared/supabase.ts';

serve('GET', async (request) => {
  const itemId = itemIdFromQuery(request);
  await requireAdmin(request);
  return coverResponse(itemId, false);
});
