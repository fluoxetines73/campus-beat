import Storage from 'expo-sqlite/kv-store';
import type { Detail } from './database.types';

const prefix = 'offline.article.';
export const storeArticle = (item: Detail) => Storage.setItem(prefix + item.id, JSON.stringify(item));
export const removeArticle = (id: string) => Storage.removeItem(prefix + id);
export async function offlineArticles(): Promise<Detail[]> {
  const keys = (await Storage.getAllKeys()).filter(key => key.startsWith(prefix));
  const entries = await Promise.all(keys.map(key => Storage.getItem(key)));
  return entries.flatMap(entry => entry ? [JSON.parse(entry) as Detail] : [])
    .sort((a, b) => b.published_at.localeCompare(a.published_at));
}
