import type { AuthError } from '@supabase/supabase-js';
import { useQueryClient } from '@tanstack/react-query';
import { router, useNavigation } from 'expo-router';
import { Alert } from 'react-native';

import { useAuth } from '../providers/auth';
import { isApiError, rpc } from './api';
import { supabase } from './supabase';

/** Thông báo tiếng Việt cho lỗi Supabase Auth. Không tiết lộ tài khoản có tồn tại hay không. */
export function authErrorMessage(error: AuthError | Error | null | undefined): string {
  const code = (error as AuthError | undefined)?.code;
  switch (code) {
    case 'invalid_credentials':
      return 'Email hoặc mật khẩu không đúng.';
    case 'email_not_confirmed':
      return 'Email chưa được xác nhận.';
    case 'otp_expired':
    case 'invalid_otp':
      return 'Mã không đúng hoặc đã hết hạn.';
    case 'over_email_send_rate_limit':
    case 'over_request_rate_limit':
      return 'Bạn đã yêu cầu quá nhiều lần. Vui lòng chờ rồi thử lại.';
    case 'weak_password':
      return 'Mật khẩu quá yếu. Hãy dùng ít nhất 8 ký tự.';
    case 'email_address_invalid':
      return 'Email không hợp lệ.';
    case 'signup_disabled':
      return 'Đăng ký đang tạm đóng.';
    default:
      if (error && /network|fetch/i.test(error.message)) return 'Không kết nối được máy chủ. Kiểm tra mạng rồi thử lại.';
      if (error && /smtp|sending/i.test(error.message)) return 'Máy chủ chưa gửi được email. Vui lòng thử lại sau.';
      return 'Đã có lỗi xảy ra. Vui lòng thử lại.';
  }
}

export const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Sau khi có phiên: thực hiện yêu cầu lưu đang chờ (A05), rồi quay về màn trước luồng
 * xác thực. Giao diện chỉ hiện Đã lưu sau khi máy chủ phản hồi.
 */
/**
 * Đóng đúng các màn xác thực ở đỉnh Stack gốc, để quay về màn đã mở luồng (kể cả trình
 * phát dạng modal) thay vì về Trang chủ (TC09).
 */
function useLeaveAuth() {
  const navigation = useNavigation();
  return () => {
    const routes = navigation.getState()?.routes ?? [];
    let count = 0;
    for (let index = routes.length - 1; index >= 0 && routes[index].name.startsWith('auth/'); index -= 1) count += 1;
    if (count > 0) router.dismiss(count);
    else if (router.canGoBack()) router.back();
  };
}

export function useCompleteAuth() {
  const { takePendingSave } = useAuth();
  const queryClient = useQueryClient();
  const leave = useLeaveAuth();

  return async () => {
    const pending = takePendingSave();
    if (pending) {
      const userId = (await supabase?.auth.getSession())?.data.session?.user.id ?? null;
      try {
        const result = await rpc('save_item', { p_item_id: pending.itemId });
        queryClient.setQueryData(['saved-state', userId, pending.itemId], {
          item_id: result.item_id,
          saved: true,
          saved_at: result.saved_at,
        });
      } catch (error) {
        Alert.alert(
          'Chưa lưu được',
          isApiError(error, 'not_found')
            ? 'Mục này không còn khả dụng nên không thể lưu.'
            : 'Đã đăng nhập nhưng chưa lưu được mục. Hãy bấm Thử lưu lại.',
        );
      }
    }
    leave();
  };
}

/** Hủy luồng xác thực: bỏ yêu cầu lưu đang chờ để không ghi khi vào lại (TC10). */
export function useCancelAuth() {
  const { setPendingSave } = useAuth();
  const leave = useLeaveAuth();
  return () => {
    setPendingSave(null);
    leave();
  };
}
