import { useEffect, useState } from 'react';

/** Trả giá trị sau khi người dùng ngừng gõ, để không gọi API ở mỗi phím. */
export function useDebounced<T>(value: T, delay = 300): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debounced;
}
