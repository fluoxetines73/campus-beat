import type { HomeFeed } from './database.types';
import { supabase } from './supabase';

export async function fetchHome(signal: AbortSignal): Promise<HomeFeed> {
  if (!supabase) throw new Error('Thiếu cấu hình Supabase.');

  const { data, error } = await supabase
    .rpc('get_home')
    .abortSignal(signal);

  if (error) throw error;
  if (!data) throw new Error('Danh mục chưa trả dữ liệu.');
  return data;
}
