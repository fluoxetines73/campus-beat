import { Stack } from 'expo-router';

import { colors } from '../../../components/screen';

// Màn danh mục và chi tiết dùng chung giữa tab Trang chủ và Thư viện. Mỗi nhóm có màn gốc riêng.
export const unstable_settings = {
  anchor: 'index',
  library: { anchor: 'library' },
};

export default function SharedStack() {
  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }} />;
}
