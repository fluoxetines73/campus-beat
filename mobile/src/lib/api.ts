// Lớp gọi API. Chuyển lỗi PostgREST, Edge Functions và mạng thành ApiError có mã thống nhất.

import type { PostgrestError } from '@supabase/supabase-js';

import type { Database } from './database.types';
import { supabase, supabaseUrl, publishableKey } from './supabase';

export type ApiErrorKind =
  | 'invalid_input'
  | 'auth_required'
  | 'forbidden'
  | 'not_found'
  | 'conflict'
  | 'duplicate_media'
  | 'source_unavailable'
  | 'provider_busy'
  | 'network'
  | 'not_configured'
  | 'unknown';

export class ApiError extends Error {
  constructor(
    readonly kind: ApiErrorKind,
    message: string,
    readonly status: number | null = null,
    readonly detail: string | null = null,
    readonly extra: Record<string, unknown> = {},
  ) {
    super(message);
  }
}

const statusKinds: Record<number, ApiErrorKind> = {
  400: 'invalid_input',
  401: 'auth_required',
  403: 'forbidden',
  404: 'not_found',
  409: 'conflict',
  422: 'source_unavailable',
  503: 'provider_busy',
};

function fromPostgrest(error: PostgrestError): ApiError {
  const match = /^PT(\d{3})$/.exec(error.code ?? '');
  if (match) {
    const status = Number(match[1]);
    return new ApiError(statusKinds[status] ?? 'unknown', error.message, status, error.details || null);
  }
  // Quyền EXECUTE bị từ chối khi chưa đăng nhập, JWT hết hạn hoặc không hợp lệ.
  if (error.code === '42501' || error.code === 'PGRST301' || error.code === 'PGRST303') {
    return new ApiError('auth_required', error.message, 401);
  }
  if (error.code === '22P02' || error.code?.startsWith('PGRST1')) {
    return new ApiError('invalid_input', error.message, 400);
  }
  if (!error.code && /network|fetch|abort/i.test(error.message)) {
    return new ApiError('network', error.message);
  }
  return new ApiError('unknown', error.message);
}

function client() {
  if (!supabase) throw new ApiError('not_configured', 'Thiếu cấu hình Supabase.');
  return supabase;
}

type Functions = Database['public']['Functions'];

export async function rpc<Name extends keyof Functions>(
  name: Name,
  args: Functions[Name]['Args'],
  signal?: AbortSignal,
): Promise<Functions[Name]['Returns']> {
  let query = client().rpc(name, args as never);
  if (signal) query = query.abortSignal(signal);
  let result;
  try {
    result = await query;
  } catch (error) {
    throw new ApiError('network', error instanceof Error ? error.message : 'network');
  }
  if (result.error) throw fromPostgrest(result.error);
  return result.data as unknown as Functions[Name]['Returns'];
}

/** URL tuyệt đối của Edge Function hoặc đường dẫn tương đối API trả về. */
export function apiUrl(path: string): string {
  return path.startsWith('http') ? path : `${supabaseUrl ?? ''}${path}`;
}

export async function authHeaders(): Promise<Record<string, string>> {
  const headers: Record<string, string> = { apikey: publishableKey ?? '' };
  const session = supabase ? (await supabase.auth.getSession()).data.session : null;
  if (session) headers.Authorization = `Bearer ${session.access_token}`;
  return headers;
}

/** Gọi Edge Function, trả JSON hoặc ném ApiError theo { error: { code, message } }. */
export async function callFunction<T>(
  name: string,
  init: { method: 'GET' | 'POST'; query?: Record<string, string>; body?: unknown; signal?: AbortSignal },
): Promise<T> {
  if (!supabaseUrl) throw new ApiError('not_configured', 'Thiếu cấu hình Supabase.');
  const url = new URL(`${supabaseUrl}/functions/v1/${name}`);
  for (const [key, value] of Object.entries(init.query ?? {})) url.searchParams.set(key, value);

  let response: Response;
  try {
    response = await fetch(url.toString(), {
      method: init.method,
      headers: { ...(await authHeaders()), 'Content-Type': 'application/json' },
      body: init.body === undefined ? undefined : JSON.stringify(init.body),
      signal: init.signal,
    });
  } catch (error) {
    throw new ApiError('network', error instanceof Error ? error.message : 'network');
  }

  const payload = await response.json().catch(() => null);
  if (response.ok) return payload as T;

  const body = (payload as { error?: { code?: string; message?: string } & Record<string, unknown> } | null)?.error;
  const code = body?.code as ApiErrorKind | undefined;
  const kind = code && code in kindMessages ? code : statusKinds[response.status] ?? 'unknown';
  throw new ApiError(kind, body?.message ?? `HTTP ${response.status}`, response.status, null, body ?? {});
}

const kindMessages: Record<ApiErrorKind, string> = {
  invalid_input: 'Dữ liệu chưa hợp lệ.',
  auth_required: 'Cần đăng nhập để tiếp tục.',
  forbidden: 'Tài khoản không có quyền thực hiện thao tác này.',
  not_found: 'Nội dung không tồn tại hoặc đã bị gỡ.',
  conflict: 'Dữ liệu đã thay đổi. Hãy tải lại trước khi tiếp tục.',
  duplicate_media: 'Mục đã có trong danh mục.',
  source_unavailable: 'Nguồn không khả dụng.',
  provider_busy: 'Nhà cung cấp đang bận. Vui lòng thử lại sau.',
  network: 'Không kết nối được máy chủ. Kiểm tra mạng rồi thử lại.',
  not_configured: 'Ứng dụng chưa được cấu hình Supabase.',
  unknown: 'Đã có lỗi xảy ra. Vui lòng thử lại.',
};

/** Thông báo tiếng Việt cho người dùng. */
export function errorMessage(error: unknown): string {
  if (error instanceof ApiError) return kindMessages[error.kind];
  return kindMessages.unknown;
}

export function isApiError(error: unknown, ...kinds: ApiErrorKind[]): error is ApiError {
  return error instanceof ApiError && (kinds.length === 0 || kinds.includes(error.kind));
}
