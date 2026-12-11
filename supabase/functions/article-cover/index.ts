// A14. Ảnh bìa của bản tin đang công khai. Mục ẩn hoặc không tồn tại trả 404.
import { itemIdFromQuery, serve } from '../_shared/http.ts';
import { coverResponse } from '../_shared/supabase.ts';

serve('GET', (request) => coverResponse(itemIdFromQuery(request), true));
