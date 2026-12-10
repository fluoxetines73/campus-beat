// Xác minh nguồn YouTube và Jamendo. URL người dùng nhập chỉ dùng để trích ID từ tên miền
// được phép. Máy chủ luôn gọi endpoint cố định của nhà cung cấp.

import { HttpError } from './http.ts';

export type Media = {
  provider: 'youtube' | 'jamendo';
  external_id: string;
  source_url: string;
  duration_s: number | null;
  license_url: string | null;
};

export type Preview = {
  kind: 'video' | 'track';
  title: string;
  creator: string;
  artwork_url: string | null;
  media: Media;
};

export type SourceRef = { provider: Media['provider']; externalId: string };

const youtubeHosts = new Set(['youtube.com', 'www.youtube.com', 'm.youtube.com', 'youtu.be']);
const jamendoHosts = new Set(['jamendo.com', 'www.jamendo.com']);
const youtubeId = /^[A-Za-z0-9_-]{11}$/;

function invalidUrl(): never {
  throw new HttpError(400, 'invalid_input', 'Liên kết không phải video YouTube hoặc bài hát Jamendo hợp lệ.');
}

export function parseSourceUrl(input: string): SourceRef {
  let url: URL;
  try {
    url = new URL(input);
  } catch {
    invalidUrl();
  }
  if (url.protocol !== 'https:' || url.username || url.password || url.port) invalidUrl();
  const host = url.hostname.toLowerCase();
  const segments = url.pathname.split('/').filter(Boolean);

  if (youtubeHosts.has(host)) {
    let id: string | null = null;
    if (host === 'youtu.be') {
      id = segments[0] ?? null;
    } else if (segments[0] === 'watch') {
      id = url.searchParams.get('v');
    } else if (['shorts', 'embed', 'live'].includes(segments[0] ?? '')) {
      id = segments[1] ?? null;
    }
    if (!id || !youtubeId.test(id)) invalidUrl();
    return { provider: 'youtube', externalId: id };
  }

  if (jamendoHosts.has(host)) {
    // /track/<id>/<slug>, có thể kèm tiền tố ngôn ngữ như /en/track/<id>/<slug>.
    const start = segments[0] === 'track' ? 0 : segments[1] === 'track' ? 1 : -1;
    const id = start >= 0 ? segments[start + 1] : undefined;
    if (!id || !/^\d{1,12}$/.test(id)) invalidUrl();
    return { provider: 'jamendo', externalId: id };
  }

  invalidUrl();
}

function requireSecret(name: string): string {
  const value = Deno.env.get(name)?.trim();
  if (!value) {
    throw new HttpError(500, 'provider_not_configured', 'Máy chủ chưa cấu hình khóa nhà cung cấp.');
  }
  return value;
}

function unavailable(message: string): never {
  throw new HttpError(422, 'source_unavailable', message);
}

function busy(): never {
  throw new HttpError(503, 'provider_busy', 'Nhà cung cấp đang bận hoặc tạm lỗi. Vui lòng thử lại sau.');
}

async function fetchJson(url: URL): Promise<{ status: number; body: unknown }> {
  let response: Response;
  try {
    response = await fetch(url, { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(10_000) });
  } catch {
    busy();
  }
  let body: unknown = null;
  try {
    body = await response.json();
  } catch {
    // Một số lỗi của nhà cung cấp không có JSON.
  }
  return { status: response.status, body };
}

const httpsOrNull = (value: unknown) =>
  typeof value === 'string' && value.trim() !== '' ? value.trim().replace(/^http:\/\//, 'https://') : null;

// ---------------------------------------------------------------------------
// YouTube Data API v3
// ---------------------------------------------------------------------------

type YouTubeVideo = {
  snippet?: { title?: string; channelTitle?: string; thumbnails?: Record<string, { url?: string }> };
  status?: { embeddable?: boolean; privacyStatus?: string; uploadStatus?: string };
};

async function previewYouTube(videoId: string): Promise<Preview> {
  const key = requireSecret('YOUTUBE_API_KEY');
  const url = new URL('https://www.googleapis.com/youtube/v3/videos');
  url.searchParams.set('part', 'snippet,status');
  url.searchParams.set('id', videoId);
  url.searchParams.set('key', key);

  const { status, body } = await fetchJson(url);
  if (status === 403 || status === 429 || status >= 500) busy();
  if (status !== 200) {
    throw new HttpError(500, 'provider_not_configured', 'Khóa YouTube không hợp lệ hoặc chưa bật API.');
  }

  const video = (body as { items?: YouTubeVideo[] }).items?.[0];
  if (!video?.snippet) unavailable('Video không tồn tại hoặc không công khai.');
  if (video.status?.privacyStatus === 'private') unavailable('Video không công khai.');
  if (video.status?.embeddable === false) unavailable('Chủ video không cho phép nhúng.');

  const title = video.snippet.title?.trim();
  const creator = video.snippet.channelTitle?.trim();
  if (!title || !creator) unavailable('Nguồn thiếu tiêu đề hoặc tên kênh.');
  const thumbnails = video.snippet.thumbnails ?? {};
  const artwork = thumbnails.high?.url ?? thumbnails.medium?.url ?? thumbnails.default?.url ?? null;

  return {
    kind: 'video',
    title: title.slice(0, 160),
    creator: creator.slice(0, 160),
    artwork_url: httpsOrNull(artwork),
    media: {
      provider: 'youtube',
      external_id: videoId,
      source_url: `https://www.youtube.com/watch?v=${videoId}`,
      duration_s: null,
      license_url: null,
    },
  };
}

// ---------------------------------------------------------------------------
// Jamendo API v3
// ---------------------------------------------------------------------------

type JamendoTrack = {
  id?: string;
  name?: string;
  artist_name?: string;
  duration?: number;
  audio?: string;
  shareurl?: string;
  image?: string;
  album_image?: string;
  license_ccurl?: string;
};

async function fetchJamendoTrack(trackId: string): Promise<JamendoTrack | null> {
  const clientId = requireSecret('JAMENDO_CLIENT_ID');
  const url = new URL('https://api.jamendo.com/v3.0/tracks/');
  url.searchParams.set('client_id', clientId);
  url.searchParams.set('format', 'json');
  url.searchParams.set('id', trackId);
  url.searchParams.set('include', 'licenses');
  url.searchParams.set('audioformat', 'mp32');
  url.searchParams.set('type', 'single albumtrack');

  const { status, body } = await fetchJson(url);
  if (status === 429 || status >= 500) busy();
  const response = body as { headers?: { status?: string; code?: number }; results?: JamendoTrack[] } | null;
  if (status !== 200 || !response?.headers) busy();
  if (response.headers.status !== 'success' || response.headers.code !== 0) {
    // Mã 5 là client_id không hợp lệ theo tài liệu Jamendo.
    if (response.headers.code === 5) {
      throw new HttpError(500, 'provider_not_configured', 'Client ID Jamendo không hợp lệ.');
    }
    busy();
  }
  return response.results?.[0] ?? null;
}

async function previewJamendo(trackId: string): Promise<Preview> {
  const track = await fetchJamendoTrack(trackId);
  if (!track) unavailable('Bài hát không tồn tại trên Jamendo.');

  const title = track.name?.trim();
  const creator = track.artist_name?.trim();
  const duration = Number(track.duration);
  const license = httpsOrNull(track.license_ccurl);
  if (!title || !creator) unavailable('Nguồn thiếu tên bài hoặc nghệ sĩ.');
  if (!track.audio) unavailable('Bài hát không có luồng phát.');
  if (!Number.isInteger(duration) || duration <= 0) unavailable('Bài hát thiếu thời lượng.');
  if (!license) unavailable('Bài hát thiếu thông tin giấy phép.');

  return {
    kind: 'track',
    title: title.slice(0, 160),
    creator: creator.slice(0, 160),
    artwork_url: httpsOrNull(track.image ?? track.album_image),
    media: {
      provider: 'jamendo',
      external_id: trackId,
      source_url: httpsOrNull(track.shareurl) ?? `https://www.jamendo.com/track/${trackId}`,
      duration_s: duration,
      license_url: license,
    },
  };
}

export function preview(source: SourceRef): Promise<Preview> {
  return source.provider === 'youtube' ? previewYouTube(source.externalId) : previewJamendo(source.externalId);
}

/** A13. Xin URL phát mới cho bài Jamendo. */
export async function jamendoStream(trackId: string): Promise<{ audio_url: string; duration_s: number }> {
  const track = await fetchJamendoTrack(trackId);
  const audio = httpsOrNull(track?.audio);
  const duration = Number(track?.duration);
  if (!track || !audio) unavailable('Bài hát không còn luồng phát trên Jamendo.');
  return { audio_url: audio, duration_s: Number.isInteger(duration) && duration > 0 ? duration : 0 };
}
