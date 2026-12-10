// A13. Kiểm tra mục công khai rồi tra lại Jamendo để lấy URL phát mới.
import { HttpError, itemIdFromQuery, json, serve } from '../_shared/http.ts';
import { jamendoStream } from '../_shared/providers.ts';
import { anonClient } from '../_shared/supabase.ts';

type Detail = { media: { provider: string; external_id: string; duration_s: number | null } | null };

serve('GET', async (request) => {
  const itemId = itemIdFromQuery(request);
  const { data, error } = await anonClient().rpc('get_item', { p_item_id: itemId });
  if (error) {
    if (error.code === 'PT404' || error.code === '22P02') {
      throw new HttpError(404, 'not_found', 'Bài hát không tồn tại hoặc đã bị gỡ.');
    }
    throw error;
  }

  const media = (data as Detail).media;
  if (media?.provider !== 'jamendo') {
    throw new HttpError(404, 'not_found', 'Mục này không phải bài hát.');
  }
  const stream = await jamendoStream(media.external_id);
  return json({
    item_id: itemId,
    audio_url: stream.audio_url,
    duration_s: stream.duration_s || media.duration_s,
  });
});
