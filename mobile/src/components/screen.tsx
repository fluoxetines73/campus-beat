import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { router } from 'expo-router';
import type { PropsWithChildren, ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export const colors = {
  background: '#FAF9F6',
  surface: '#FFFFFF',
  text: '#211D1A',
  muted: '#615851',
  accent: '#B73812',
  accentSoft: '#FBE3DA',
  border: '#E8E1DB',
  chip: '#EFEBE7',
  dark: '#2B2320',
  danger: '#A4260B',
  success: '#2E6B3F',
};

export const spacing = { xs: 4, sm: 8, md: 16, lg: 24 };
export const radius = 12;

/** Màn cấp tab: tiêu đề lớn, nội dung cuộn. */
export function Screen({ title, children, header }: PropsWithChildren<{ title: string; header?: ReactNode }>) {
  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        {header ?? <Text accessibilityRole="header" style={styles.title}>{title}</Text>}
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}

/** Màn con: thanh tiêu đề có nút quay lại và hành động bên phải. */
export function StackScreen({
  title,
  right,
  children,
  backIcon = 'arrow-back',
  onBack,
}: PropsWithChildren<{
  title: string;
  right?: ReactNode;
  backIcon?: 'arrow-back' | 'keyboard-arrow-down' | 'close';
  onBack?: () => void;
}>) {
  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={styles.safeArea}>
      <View style={styles.bar}>
        <IconButton
          icon={backIcon}
          label={backIcon === 'keyboard-arrow-down' ? 'Thu gọn' : 'Quay lại'}
          onPress={onBack ?? (() => (router.canGoBack() ? router.back() : router.replace('/')))}
        />
        <Text accessibilityRole="header" numberOfLines={1} style={styles.barTitle}>{title}</Text>
        <View style={styles.barRight}>{right}</View>
      </View>
      <View style={styles.flex}>{children}</View>
    </SafeAreaView>
  );
}

export function IconButton({
  icon,
  label,
  onPress,
  color = colors.text,
  disabled,
}: {
  icon: React.ComponentProps<typeof MaterialIcons>['name'];
  label: string;
  onPress: () => void;
  color?: string;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      hitSlop={4}
      onPress={onPress}
      style={({ pressed }) => [styles.iconButton, pressed && styles.pressed, disabled && styles.disabled]}
    >
      <MaterialIcons name={icon} size={26} color={color} />
    </Pressable>
  );
}

export const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  content: { padding: spacing.md, paddingBottom: spacing.lg * 2, gap: spacing.md },
  title: { color: colors.text, fontSize: 28, fontWeight: '700', marginTop: spacing.sm },
  bar: { flexDirection: 'row', alignItems: 'center', minHeight: 56, paddingHorizontal: spacing.xs, gap: spacing.xs },
  barTitle: { flex: 1, color: colors.text, fontSize: 22, fontWeight: '700' },
  barRight: { flexDirection: 'row', alignItems: 'center' },
  iconButton: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center', borderRadius: 24 },
  pressed: { opacity: 0.6 },
  disabled: { opacity: 0.4 },
});
