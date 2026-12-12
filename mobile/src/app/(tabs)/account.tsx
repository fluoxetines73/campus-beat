// S07 · Tài khoản. Nút Quản lý nội dung chỉ hiện khi A12 trả admin.
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, radius, Screen, spacing } from '../../components/screen';
import { Button, Loading } from '../../components/ui';
import { usePlayer } from '../../providers/player';
import { useAuth } from '../../providers/auth';

export default function AccountScreen() {
  const { session, email, role, roleLoading, signOut } = useAuth();
  const { stop } = usePlayer();
  const [signingOut, setSigningOut] = useState(false);

  if (session === undefined) {
    return <Screen title="Tài khoản"><Loading /></Screen>;
  }

  if (!session) {
    return (
      <Screen title="Tài khoản">
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Bạn đang dùng với tư cách khách</Text>
          <Text style={styles.secondary}>
            Khách vẫn xem video, nghe nhạc và đọc bản tin. Đăng nhập để lưu nội dung vào Thư viện.
          </Text>
          <Button label="Đăng nhập hoặc đăng ký" onPress={() => router.push('/auth/sign-in')} />
        </View>
      </Screen>
    );
  }

  const initials = (email ?? 'CB').slice(0, 2).toUpperCase();
  return (
    <Screen title="Tài khoản">
      <Button label="Lịch sử nghe và xem" onPress={() => router.push('/history' as import('expo-router').Href)} />
      <View style={[styles.card, styles.profile]}>
        <View style={styles.avatar} accessible={false}><Text style={styles.avatarLabel}>{initials}</Text></View>
        <View style={styles.flex}>
          <Text style={styles.cardTitle}>{roleLoading ? 'Đang kiểm tra vai trò…' : role === 'admin' ? 'Quản trị viên' : 'Sinh viên'}</Text>
          <Text style={styles.secondary} numberOfLines={1}>{email}</Text>
        </View>
      </View>

      <Text accessibilityRole="header" style={styles.section}>Cài đặt tài khoản</Text>
      <View style={styles.menu}>
        {role === 'admin' && (
          <MenuItem icon="dashboard" label="Quản lý nội dung" chevron onPress={() => router.push('/admin')} />
        )}
        <MenuItem
          icon="logout"
          label={signingOut ? 'Đang đăng xuất…' : 'Đăng xuất'}
          onPress={async () => {
            setSigningOut(true);
            stop();
            await signOut();
            setSigningOut(false);
          }}
        />
      </View>
    </Screen>
  );
}

function MenuItem({ icon, label, onPress, chevron }: {
  icon: 'dashboard' | 'logout';
  label: string;
  onPress: () => void;
  chevron?: boolean;
}) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={styles.menuItem}>
      <MaterialIcons name={icon} size={22} color={icon === 'dashboard' ? colors.accent : colors.muted} />
      <Text style={styles.menuLabel}>{label}</Text>
      {chevron && <MaterialIcons name="chevron-right" size={24} color={colors.muted} />}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  card: {
    gap: 12,
    padding: spacing.md,
    borderRadius: radius + 4,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  profile: { flexDirection: 'row', alignItems: 'center' },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 14,
    backgroundColor: colors.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarLabel: { color: colors.accent, fontSize: 22, fontWeight: '800' },
  cardTitle: { color: colors.text, fontSize: 20, fontWeight: '700' },
  secondary: { color: colors.muted, fontSize: 15 },
  section: { color: colors.text, fontSize: 19, fontWeight: '700', marginTop: spacing.sm },
  menu: { borderRadius: radius + 4, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
  menuItem: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56, paddingHorizontal: spacing.md },
  menuLabel: { flex: 1, color: colors.text, fontSize: 16, fontWeight: '600' },
});
