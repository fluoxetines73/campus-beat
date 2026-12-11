import type { Card } from '../lib/database.types';
import { usePlayer } from './player';

/** Phát danh sách bài từ vị trí được chọn. Chỉ các bài đã tải lúc bấm vào hàng đợi. */
export function usePlayTracks() {
  const { playQueue } = usePlayer();
  return (items: Card[], index: number) => playQueue(items, index);
}
