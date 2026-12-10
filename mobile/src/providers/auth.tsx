// Phiên đăng nhập, vai trò (A12) và yêu cầu lưu đang chờ khi khách bấm Lưu.
//
// Yêu cầu chờ chỉ nằm trong bộ nhớ: hủy luồng xác thực hoặc buộc dừng app thì không còn
// lệnh ghi nào khi mở lại (TC10).

import type { Session } from '@supabase/supabase-js';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type PropsWithChildren } from 'react';

import { rpc } from '../lib/api';
import type { Kind, Role } from '../lib/database.types';
import { supabase } from '../lib/supabase';

export type PendingSave = { itemId: string; kind: Kind; title: string };

type AuthContextValue = {
  /** undefined khi đang khôi phục phiên đã lưu. */
  session: Session | null | undefined;
  userId: string | null;
  email: string | null;
  role: Role | null;
  roleLoading: boolean;
  pendingSave: PendingSave | null;
  setPendingSave: (pending: PendingSave | null) => void;
  takePendingSave: () => PendingSave | null;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

/** Khóa truy vấn chứa dữ liệu riêng của tài khoản. Xóa khi đăng xuất hoặc đổi tài khoản. */
export const privateQueryRoots = ['role', 'saved-state', 'library', 'admin'] as const;

export function AuthProvider({ children }: PropsWithChildren) {
  const queryClient = useQueryClient();
  const [session, setSession] = useState<Session | null | undefined>(supabase ? undefined : null);
  const [pendingSave, setPending] = useState<PendingSave | null>(null);
  const pendingRef = useRef<PendingSave | null>(null);
  const userId = session?.user.id ?? null;
  const previousUser = useRef<string | null>(null);

  useEffect(() => {
    if (!supabase) return;
    void supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = supabase.auth.onAuthStateChange((_event, next) => setSession(next));
    return () => data.subscription.unsubscribe();
  }, []);

  // Đổi tài khoản hoặc mất phiên: bỏ dữ liệu riêng của tài khoản trước đó (A11, A23).
  useEffect(() => {
    if (session === undefined) return;
    if (previousUser.current !== userId) {
      for (const root of privateQueryRoots) queryClient.removeQueries({ queryKey: [root] });
      previousUser.current = userId;
    }
  }, [queryClient, session, userId]);

  const role = useQuery({
    queryKey: ['role', userId],
    enabled: !!userId,
    queryFn: ({ signal }) => rpc('get_account_role', {}, signal),
    staleTime: 60_000,
  });

  const setPendingSave = useCallback((pending: PendingSave | null) => {
    pendingRef.current = pending;
    setPending(pending);
  }, []);

  const value = useMemo<AuthContextValue>(() => ({
    session,
    userId,
    email: session?.user.email ?? null,
    role: userId ? role.data?.role ?? null : null,
    roleLoading: !!userId && role.isPending,
    pendingSave,
    setPendingSave,
    takePendingSave: () => {
      const pending = pendingRef.current;
      setPendingSave(null);
      return pending;
    },
    signOut: async () => {
      setPendingSave(null);
      await supabase?.auth.signOut({ scope: 'local' });
    },
  }), [session, userId, role.data, role.isPending, pendingSave, setPendingSave]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth phải nằm trong AuthProvider.');
  return value;
}

/** Header cho ảnh cần phiên đăng nhập, ví dụ ảnh bìa quản trị (A18). */
export function useImageHeaders(): Record<string, string> | undefined {
  const { session } = useAuth();
  return useMemo(
    () => (session ? { Authorization: `Bearer ${session.access_token}` } : undefined),
    [session],
  );
}
