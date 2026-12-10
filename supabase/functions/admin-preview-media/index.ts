// A19. Xác minh URL YouTube/Jamendo và trả thông tin xem trước.
import { json, serve, urlFromBody } from '../_shared/http.ts';
import { duplicateGuard } from '../_shared/media.ts';
import { parseSourceUrl, preview } from '../_shared/providers.ts';
import { requireAdmin } from '../_shared/supabase.ts';

serve('POST', async (request) => {
  await requireAdmin(request);
  const source = parseSourceUrl(await urlFromBody(request));
  await duplicateGuard(source);
  return json(await preview(source));
});
