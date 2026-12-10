import { Redirect, Stack } from 'expo-router';

import { colors } from '../../components/screen';
import { Loading } from '../../components/ui';
import { useAuth } from '../../providers/auth';

/** Chỉ hiển thị khi A12 trả admin. Mọi thao tác ghi vẫn được backend kiểm tra lại. */
export default function AdminLayout() {
  const { session, role, roleLoading } = useAuth();
  if (session === undefined || roleLoading) return <Loading />;
  if (!session || role !== 'admin') return <Redirect href="/account" />;
  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }} />;
}
