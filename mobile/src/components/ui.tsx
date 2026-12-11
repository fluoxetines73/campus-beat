import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useState, type ReactNode } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type ImageStyle,
  type StyleProp,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';

import { apiUrl, errorMessage } from '../lib/api';
import { colors, radius, spacing } from './screen';

type IconName = React.ComponentProps<typeof MaterialIcons>['name'];

export function Button({
  label,
  onPress,
  variant = 'primary',
  icon,
  busy,
  disabled,
  style,
  accessibilityHint,
}: {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'outline' | 'text' | 'danger';
  icon?: IconName;
  busy?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  accessibilityHint?: string;
}) {
  const inactive = disabled || busy;
  const tint = variant === 'primary' ? colors.surface : variant === 'danger' ? colors.danger : colors.accent;
  const textColor = variant === 'outline' ? colors.text : tint;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: !!inactive, busy: !!busy }}
      disabled={inactive}
      onPress={onPress}
      style={({ pressed }) => [
        ui.button,
        variant === 'primary' && ui.buttonPrimary,
        variant === 'outline' && ui.buttonOutline,
        pressed && { opacity: 0.75 },
        inactive && { opacity: 0.5 },
        style,
      ]}
    >
      {busy
        ? <ActivityIndicator color={tint} />
        : icon && <MaterialIcons name={icon} size={22} color={variant === 'outline' ? colors.accent : tint} />}
      <Text style={[ui.buttonLabel, { color: textColor }]}>{label}</Text>
    </Pressable>
  );
}

export function Chip({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityLabel={label}
      accessibilityState={{ selected }}
      onPress={onPress}
      // Chip cao 40dp theo thiết kế; mở rộng vùng chạm lên 48dp.
      hitSlop={{ top: 4, bottom: 4 }}
      style={[ui.chip, selected && ui.chipSelected]}
    >
      <Text style={[ui.chipLabel, selected && ui.chipLabelSelected]}>{label}</Text>
    </Pressable>
  );
}

export function ChipRow<T extends string | null>({
  options,
  value,
  onChange,
  label,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  label: string;
}) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      accessibilityRole="tablist"
      accessibilityLabel={label}
      contentContainerStyle={ui.chipRow}
      keyboardShouldPersistTaps="handled"
    >
      {options.map((option) => (
        <Chip key={option.value ?? 'all'} label={option.label} selected={option.value === value}
          onPress={() => onChange(option.value)} />
      ))}
    </ScrollView>
  );
}

export function SearchField({ value, onChange, placeholder }: { value: string; onChange: (text: string) => void; placeholder: string }) {
  return (
    <View style={ui.search}>
      <MaterialIcons name="search" size={22} color={colors.muted} />
      <TextInput
        accessibilityLabel={placeholder}
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor={colors.muted}
        maxLength={120}
        returnKeyType="search"
        style={ui.searchInput}
      />
      {value !== '' && (
        <Pressable accessibilityRole="button" accessibilityLabel="Xóa tìm kiếm" onPress={() => onChange('')} style={ui.clear}>
          <MaterialIcons name="close" size={20} color={colors.muted} />
        </Pressable>
      )}
    </View>
  );
}

export function Field({
  label,
  required,
  error,
  ref,
  ...input
}: TextInputProps & { label: string; required?: boolean; error?: string | null; ref?: React.Ref<React.ComponentRef<typeof TextInput>> }) {
  return (
    <View style={ui.field}>
      <Text style={ui.fieldLabel}>{label}{required ? ' *' : ''}</Text>
      <TextInput
        ref={ref}
        accessibilityLabel={label}
        accessibilityHint={error ?? undefined}
        placeholderTextColor={colors.muted}
        {...input}
        style={[ui.input, input.multiline && ui.inputMultiline, !!error && ui.inputError, input.style]}
      />
      {!!error && <Text accessibilityLiveRegion="polite" style={ui.fieldError}>{error}</Text>}
    </View>
  );
}

export function Loading({ label = 'Đang tải' }: { label?: string }) {
  return (
    <View style={ui.state}>
      <ActivityIndicator color={colors.accent} accessibilityLabel={label} />
    </View>
  );
}

export function ErrorState({ error, onRetry, message }: { error?: unknown; onRetry?: () => void; message?: string }) {
  return (
    <View style={ui.state}>
      <Text accessibilityLiveRegion="polite" style={ui.stateText}>{message ?? errorMessage(error)}</Text>
      {onRetry && <Button label="Thử lại" icon="refresh" variant="outline" onPress={onRetry} />}
    </View>
  );
}

export function EmptyState({ message, action }: { message: string; action?: ReactNode }) {
  return (
    <View style={ui.state}>
      <Text style={ui.stateText}>{message}</Text>
      {action}
    </View>
  );
}

/** Ảnh bìa hoặc ảnh nguồn. Lỗi tải hiển thị hình giữ chỗ. */
export function Artwork({
  uri,
  style,
  icon = 'image',
  label,
  headers,
}: {
  uri: string | null | undefined;
  style: StyleProp<ImageStyle>;
  icon?: IconName;
  label?: string;
  /** Ảnh quản trị (A18) cần JWT. */
  headers?: Record<string, string>;
}) {
  const [failed, setFailed] = useState(false);
  if (!uri || failed) {
    return (
      <View accessible={!!label} accessibilityLabel={label} style={[ui.placeholder, style as StyleProp<ViewStyle>]}>
        <MaterialIcons name={icon} size={32} color={colors.muted} />
      </View>
    );
  }
  return (
    <Image
      accessibilityLabel={label}
      accessibilityIgnoresInvertColors
      source={{ uri: apiUrl(uri), headers }}
      onError={() => setFailed(true)}
      resizeMode="cover"
      style={[ui.image, style]}
    />
  );
}

export function Badge({ label, tone = 'accent' }: { label: string; tone?: 'accent' | 'muted' }) {
  return (
    <View style={[ui.badge, tone === 'muted' && ui.badgeMuted]}>
      <Text style={[ui.badgeLabel, tone === 'muted' && ui.badgeLabelMuted]}>{label}</Text>
    </View>
  );
}

export const ui = StyleSheet.create({
  button: {
    minHeight: 52,
    borderRadius: radius,
    paddingHorizontal: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  buttonPrimary: { backgroundColor: colors.accent },
  buttonOutline: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  buttonLabel: { fontSize: 16, fontWeight: '700' },
  chipRow: { gap: spacing.sm, paddingVertical: 2 },
  chip: {
    minHeight: 40,
    minWidth: 48,
    paddingHorizontal: spacing.md,
    borderRadius: 20,
    backgroundColor: colors.chip,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipSelected: { backgroundColor: colors.accentSoft },
  chipLabel: { color: colors.muted, fontSize: 14, fontWeight: '500' },
  chipLabelSelected: { color: colors.accent, fontWeight: '700' },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: 52,
    paddingLeft: spacing.md,
    borderRadius: radius,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  searchInput: { flex: 1, alignSelf: 'stretch', minHeight: 48, fontSize: 16, color: colors.text, paddingVertical: spacing.sm },
  clear: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  field: { gap: 6 },
  fieldLabel: { color: colors.text, fontSize: 14, fontWeight: '700' },
  input: {
    minHeight: 52,
    borderRadius: radius,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
    fontSize: 16,
    color: colors.text,
  },
  inputMultiline: { minHeight: 140, textAlignVertical: 'top' },
  inputError: { borderColor: colors.danger },
  fieldError: { color: colors.danger, fontSize: 14 },
  state: { alignItems: 'center', gap: spacing.md, paddingVertical: spacing.lg },
  stateText: { color: colors.muted, fontSize: 16, textAlign: 'center' },
  placeholder: { backgroundColor: colors.chip, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  image: { backgroundColor: colors.chip },
  badge: { alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12, backgroundColor: colors.accentSoft },
  badgeMuted: { backgroundColor: colors.chip },
  badgeLabel: { color: colors.accent, fontSize: 13, fontWeight: '700' },
  badgeLabelMuted: { color: colors.muted },
});
