import Storage from 'expo-sqlite/kv-store';
import type { Card } from './database.types';

export function readHistory(owner: string): Card[] {
  return JSON.parse(Storage.getItemSync('history.' + owner) ?? '[]');
}
export function recordPlayback(owner: string, item: Card) {
  try {
    const history = readHistory(owner).filter(row => row.id !== item.id);
    Storage.setItemSync('history.' + owner, JSON.stringify([item, ...history].slice(0, 100)));
  } catch {
    // Playback continues if local storage is full.
  }
}
export const clearHistory = (owner: string) => Storage.removeItemSync('history.' + owner);
