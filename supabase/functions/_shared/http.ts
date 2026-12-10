// Phản hồi JSON và lỗi theo hợp đồng { error: { code, message, ... } }.

export class HttpError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
    readonly extra: Record<string, unknown> = {},
  ) {
    super(message);
  }
}

export function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  });
}

export function errorResponse(error: unknown): Response {
  if (error instanceof HttpError) {
    return json({ error: { code: error.code, message: error.message, ...error.extra } }, error.status);
  }
  console.error(error instanceof Error ? error.message : 'unexpected_error');
  return json({ error: { code: 'internal_error', message: 'Máy chủ gặp lỗi, vui lòng thử lại.' } }, 500);
}

export function serve(method: 'GET' | 'POST', handler: (request: Request) => Promise<Response>) {
  Deno.serve(async (request) => {
    try {
      if (request.method !== method) {
        throw new HttpError(405, 'method_not_allowed', 'Phương thức không được hỗ trợ.');
      }
      return await handler(request);
    } catch (error) {
      return errorResponse(error);
    }
  });
}

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function itemIdFromQuery(request: Request): string {
  const itemId = new URL(request.url).searchParams.get('item_id') ?? '';
  if (!uuidPattern.test(itemId)) {
    throw new HttpError(400, 'invalid_input', 'item_id không hợp lệ.');
  }
  return itemId;
}

export async function urlFromBody(request: Request): Promise<string> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    throw new HttpError(400, 'invalid_input', 'Nội dung yêu cầu phải là JSON.');
  }
  const url = (body as { url?: unknown } | null)?.url;
  if (typeof url !== 'string' || url.trim() === '' || url.length > 2048) {
    throw new HttpError(400, 'invalid_input', 'Hãy nhập liên kết HTTPS hợp lệ.');
  }
  return url.trim();
}
