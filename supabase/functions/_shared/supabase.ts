import { createClient, type SupabaseClient } from 'npm:@supabase/supabase-js@2.119.2';

import { HttpError } from './http.ts';

const url = Deno.env.get('SUPABASE_URL') ?? '';

function firstKey(jsonName: string, legacyName: string): string {
  // Môi trường mới cấp khóa dạng JSON { default: "sb_..." }, môi trường cũ dùng JWT.
  const raw = Deno.env.get(jsonName);
  if (raw) {
    try {
      const keys = JSON.parse(raw) as Record<string, string>;
      const key = keys.default ?? Object.values(keys)[0];
      if (key) return key;
    } catch {
      // Bỏ qua và dùng biến cũ.
    }
  }
  return Deno.env.get(legacyName) ?? '';
}

const publishableKey = firstKey('SUPABASE_PUBLISHABLE_KEYS', 'SUPABASE_ANON_KEY');
const secretKey = firstKey('SUPABASE_SECRET_KEYS', 'SUPABASE_SERVICE_ROLE_KEY');

const options = { auth: { persistSession: false, autoRefreshToken: false } };

/** Client với quyền khách. Dùng để kiểm tra tình trạng công khai qua RPC công khai. */
export function anonClient(): SupabaseClient {
  return createClient(url, publishableKey, options);
}

/** Client mang JWT của người gọi. RPC chạy với quyền của tài khoản đó. */
export function userClient(accessToken: string): SupabaseClient {
  return createClient(url, publishableKey, {
    ...options,
    global: { headers: { Authorization: `Bearer ${accessToken}` } },
  });
}

/** Client quyền máy chủ. Chỉ dùng cho RPC nội bộ và Storage sau khi đã kiểm tra quyền. */
export function serviceClient(): SupabaseClient {
  return createClient(url, secretKey, options);
}

export type Admin = { userId: string; accessToken: string };

/** Xác minh JWT qua Supabase Auth rồi kiểm tra tư cách admin hiện tại. */
export async function requireAdmin(request: Request): Promise<Admin> {
  const header = request.headers.get('Authorization') ?? '';
  const accessToken = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
  if (!accessToken || accessToken === publishableKey) {
    throw new HttpError(401, 'auth_required', 'Cần đăng nhập.');
  }

  const { data, error } = await anonClient().auth.getUser(accessToken);
  if (error || !data.user) {
    throw new HttpError(401, 'auth_required', 'Phiên đăng nhập không hợp lệ hoặc đã hết hạn.');
  }

  const role = await userClient(accessToken).rpc('get_account_role');
  if (role.error) {
    throw new HttpError(401, 'auth_required', 'Phiên đăng nhập không hợp lệ hoặc đã hết hạn.');
  }
  if ((role.data as { role?: string } | null)?.role !== 'admin') {
    throw new HttpError(403, 'forbidden', 'Tài khoản không có quyền quản trị.');
  }
  return { userId: data.user.id, accessToken };
}

/** Lấy ảnh bìa từ bucket riêng tư và trả bytes, không cho bộ nhớ đệm lưu. */
export async function coverResponse(itemId: string, publishedOnly: boolean): Promise<Response> {
  const service = serviceClient();
  const { data: path, error } = await service.rpc('internal_cover_path', {
    p_item_id: itemId,
    p_published_only: publishedOnly,
  });
  if (error) throw error;
  if (typeof path !== 'string' || path === '') {
    throw new HttpError(404, 'not_found', 'Không tìm thấy bản tin.');
  }

  const file = await service.storage.from('covers').download(path);
  if (file.error || !file.data) {
    throw new HttpError(404, 'not_found', 'Không tìm thấy ảnh bìa.');
  }
  return new Response(file.data, {
    headers: {
      'Content-Type': file.data.type || 'application/octet-stream',
      'Cache-Control': 'no-store',
    },
  });
}
