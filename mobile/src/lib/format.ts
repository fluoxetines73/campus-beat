import type { Category, Kind } from './database.types';

export const categoryLabels: Record<Category, string> = {
  scholarship: 'Học bổng',
  job: 'Việc làm',
  volunteer: 'Công tác xã hội',
  event: 'Sự kiện',
  other: 'Khác',
};

export const categories = Object.keys(categoryLabels) as Category[];

export const kindLabels: Record<Kind, string> = { video: 'Video', track: 'Bài hát', article: 'Bản tin' };

export const withdrawnLabels: Record<Kind, string> = {
  video: 'Video đã được gỡ',
  track: 'Bài hát đã được gỡ',
  article: 'Bản tin đã được gỡ',
};

const pad = (value: number) => String(value).padStart(2, '0');

/** Ngày theo múi giờ thiết bị, dạng 25/11/2026. */
export function formatDate(iso: string): string {
  const date = new Date(iso);
  return `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()}`;
}

export function formatDateTime(iso: string): string {
  const date = new Date(iso);
  return `${formatDate(iso)} · ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

/** Thời lượng dạng 2:30. */
export function formatDuration(seconds: number | null | undefined): string {
  if (!seconds || !Number.isFinite(seconds) || seconds < 0) return '0:00';
  const total = Math.floor(seconds);
  return `${Math.floor(total / 60)}:${pad(total % 60)}`;
}

/** Thời lượng đọc được, dạng 2 phút 30 giây. */
export function formatDurationLong(seconds: number | null | undefined): string {
  if (!seconds) return '';
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;
  return [minutes ? `${minutes} phút` : '', rest ? `${rest} giây` : ''].filter(Boolean).join(' ');
}
