// Quy tắc hàng đợi nhạc, tách khỏi trình phát để kiểm thử đơn vị (TC05, TC16).
// Module này không gọi mạng hay trình phát: chỉ nhận trạng thái và trả quyết định.

import type { ApiErrorKind } from './api';
import type { Card } from './database.types';

export type QueuePhase = 'idle' | 'loading' | 'ready' | 'ended' | 'error';

/**
 * Ảnh chụp hàng đợi lúc bấm phát. Chỉ giữ bài hát, nên bản tin hay video xen giữa
 * (ví dụ trong Thư viện) không vào hàng đợi. Vị trí bắt đầu tìm theo ID của mục được bấm.
 */
export function buildQueue(items: Card[], startIndex: number): { queue: Card[]; start: number } {
  const queue = items.filter((item) => item.kind === 'track');
  const start = queue.findIndex((item) => item.id === items[startIndex]?.id);
  return { queue, start: Math.max(start, 0) };
}

/** Bỏ mục vừa bị gỡ khỏi phần chưa phát. Bài đã phát và bài đang phát giữ nguyên vị trí. */
export function dropUpcoming(queue: Card[], index: number, itemId: string): Card[] {
  return queue.filter((track, position) => position <= index || track.id !== itemId);
}

/** Vị trí nằm ngoài hàng đợi nghĩa là đã hết danh sách phát. */
export function isPastEnd(queue: Card[], index: number): boolean {
  return index < 0 || index >= queue.length;
}

/**
 * Lỗi A13 nào thì bỏ qua sang bài kế tiếp. Bài đã gỡ (404) luôn bị bỏ qua.
 * Nguồn mất stream (422) chỉ bị bỏ qua khi tự chuyển bài; người dùng tự chọn bài đó thì báo lỗi.
 */
export function shouldSkip(kind: ApiErrorKind | null, auto: boolean): boolean {
  return kind === 'not_found' || (auto && kind === 'source_unavailable');
}

/** Thông báo khi hết danh sách hoặc khi bài phát được sau một số bài bị bỏ qua. */
export function skipNotice(skipped: number, ended: boolean): string | null {
  if (skipped === 0) return null;
  return ended ? 'Đã bỏ qua bài không còn khả dụng. Hết danh sách phát.' : 'Đã bỏ qua bài không còn khả dụng.';
}

/** Thông báo khi không tải được bài và không bỏ qua. */
export function loadErrorNotice(kind: ApiErrorKind | null): string {
  if (kind === 'source_unavailable') return 'Nguồn Jamendo của bài này hiện không khả dụng.';
  if (kind === 'provider_busy') return 'Jamendo đang bận. Thử lại sau ít phút.';
  return 'Không tải được bài hát. Kiểm tra mạng rồi thử lại.';
}

export type ToggleAction = { type: 'ignore' } | { type: 'pause' } | { type: 'play' } | { type: 'load'; index: number };

/**
 * Nút Phát/Tạm dừng. Video đang giữ phiên phát thì bỏ qua (TC07).
 * Hết danh sách thì phát lại từ đầu; bài lỗi thì thử tải lại đúng bài đó.
 */
export function toggleAction(phase: QueuePhase, index: number, playing: boolean, videoHolding: boolean): ToggleAction {
  if (videoHolding) return { type: 'ignore' };
  if (phase === 'ended') return { type: 'load', index: 0 };
  if (phase === 'error') return { type: 'load', index };
  return playing ? { type: 'pause' } : { type: 'play' };
}

/** Nút Bài trước: đã nghe quá 3 giây hoặc đang ở bài đầu thì phát lại từ đầu bài. */
export function previousAction(currentTime: number, index: number): 'restart' | 'previous' {
  return currentTime > 3 || index <= 0 ? 'restart' : 'previous';
}
