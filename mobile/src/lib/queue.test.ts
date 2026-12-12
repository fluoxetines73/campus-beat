import { describe, expect, it } from '@jest/globals';

import type { Card, Kind } from './database.types';
import {
  buildQueue, dropUpcoming, isPastEnd, loadErrorNotice, previousAction, shouldSkip, skipNotice, toggleAction,
} from './queue';

function card(id: string, kind: Kind = 'track'): Card {
  return { id, kind, title: id, published_at: '2026-12-01T00:00:00Z', artwork_url: null, creator: null, category: null };
}

const ids = (queue: Card[]) => queue.map((item) => item.id);

describe('buildQueue', () => {
  it('giữ thứ tự danh sách và bắt đầu ở bài được bấm', () => {
    const { queue, start } = buildQueue([card('A'), card('B'), card('C')], 1);
    expect(ids(queue)).toEqual(['A', 'B', 'C']);
    expect(start).toBe(1);
  });

  it('bỏ video và bản tin xen giữa trong Thư viện, vị trí tính lại theo ID', () => {
    const items = [card('A'), card('N1', 'article'), card('V1', 'video'), card('B'), card('C')];
    const { queue, start } = buildQueue(items, 3);
    expect(ids(queue)).toEqual(['A', 'B', 'C']);
    expect(start).toBe(1);
  });

  it('là ảnh chụp: thêm bài vào danh sách nguồn sau đó không đổi hàng đợi', () => {
    const items = [card('A'), card('B')];
    const { queue } = buildQueue(items, 0);
    items.push(card('C'));
    expect(ids(queue)).toEqual(['A', 'B']);
  });

  it('mục được bấm không phải bài hát thì bắt đầu từ bài đầu', () => {
    const { start } = buildQueue([card('N1', 'article'), card('A'), card('B')], 0);
    expect(start).toBe(0);
  });

  it('chỉ số ngoài danh sách thì bắt đầu từ bài đầu', () => {
    expect(buildQueue([card('A'), card('B')], 9).start).toBe(0);
  });
});

describe('dropUpcoming', () => {
  it('bỏ bài bị gỡ ở phần chưa phát', () => {
    expect(ids(dropUpcoming([card('A'), card('B'), card('C')], 0, 'B'))).toEqual(['A', 'C']);
  });

  it('giữ bài đang phát và bài đã phát để chỉ số không lệch', () => {
    const queue = [card('A'), card('B'), card('C')];
    expect(ids(dropUpcoming(queue, 1, 'A'))).toEqual(['A', 'B', 'C']);
    expect(ids(dropUpcoming(queue, 1, 'B'))).toEqual(['A', 'B', 'C']);
  });

  it('ID không có trong hàng đợi thì không đổi gì', () => {
    expect(ids(dropUpcoming([card('A'), card('B')], 0, 'X'))).toEqual(['A', 'B']);
  });
});

describe('isPastEnd', () => {
  it('nhận biết hết danh sách và hàng đợi rỗng', () => {
    const queue = [card('A'), card('B')];
    expect(isPastEnd(queue, 1)).toBe(false);
    expect(isPastEnd(queue, 2)).toBe(true);
    expect(isPastEnd(queue, -1)).toBe(true);
    expect(isPastEnd([], 0)).toBe(true);
  });
});

describe('shouldSkip', () => {
  it('luôn bỏ qua bài đã gỡ (404)', () => {
    expect(shouldSkip('not_found', true)).toBe(true);
    expect(shouldSkip('not_found', false)).toBe(true);
  });

  it('bỏ qua nguồn mất stream (422) chỉ khi tự chuyển bài', () => {
    expect(shouldSkip('source_unavailable', true)).toBe(true);
    expect(shouldSkip('source_unavailable', false)).toBe(false);
  });

  it('không bỏ qua lỗi mạng, nhà cung cấp bận hoặc lỗi lạ', () => {
    expect(shouldSkip('network', true)).toBe(false);
    expect(shouldSkip('provider_busy', true)).toBe(false);
    expect(shouldSkip(null, true)).toBe(false);
  });
});

describe('thông báo', () => {
  it('chỉ báo đã bỏ qua khi có bài bị bỏ qua', () => {
    expect(skipNotice(0, false)).toBeNull();
    expect(skipNotice(0, true)).toBeNull();
    expect(skipNotice(1, false)).toBe('Đã bỏ qua bài không còn khả dụng.');
    expect(skipNotice(2, true)).toBe('Đã bỏ qua bài không còn khả dụng. Hết danh sách phát.');
  });

  it('báo lỗi theo loại', () => {
    expect(loadErrorNotice('source_unavailable')).toBe('Nguồn Jamendo của bài này hiện không khả dụng.');
    expect(loadErrorNotice('provider_busy')).toBe('Jamendo đang bận. Thử lại sau ít phút.');
    expect(loadErrorNotice('network')).toBe('Không tải được bài hát. Kiểm tra mạng rồi thử lại.');
    expect(loadErrorNotice(null)).toBe('Không tải được bài hát. Kiểm tra mạng rồi thử lại.');
  });
});

describe('toggleAction', () => {
  it('video đang giữ phiên phát thì bỏ qua mọi lệnh', () => {
    expect(toggleAction('ready', 0, false, true)).toEqual({ type: 'ignore' });
    expect(toggleAction('ended', 2, false, true)).toEqual({ type: 'ignore' });
  });

  it('hết danh sách thì phát lại từ bài đầu', () => {
    expect(toggleAction('ended', 2, false, false)).toEqual({ type: 'load', index: 0 });
  });

  it('bài lỗi thì tải lại đúng bài đó', () => {
    expect(toggleAction('error', 1, false, false)).toEqual({ type: 'load', index: 1 });
  });

  it('đang phát thì tạm dừng, đang dừng thì phát', () => {
    expect(toggleAction('ready', 0, true, false)).toEqual({ type: 'pause' });
    expect(toggleAction('ready', 0, false, false)).toEqual({ type: 'play' });
  });
});

describe('previousAction', () => {
  it('đã nghe quá 3 giây thì phát lại từ đầu bài', () => {
    expect(previousAction(3.5, 2)).toBe('restart');
  });

  it('đang ở bài đầu thì phát lại từ đầu bài', () => {
    expect(previousAction(1, 0)).toBe('restart');
  });

  it('mới nghe dưới 3 giây thì về bài trước', () => {
    expect(previousAction(2, 2)).toBe('previous');
    expect(previousAction(3, 1)).toBe('previous');
  });
});
