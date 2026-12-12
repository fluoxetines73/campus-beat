// S08 · Đăng nhập và đăng ký.
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { openAuthSessionAsync } from 'expo-web-browser';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { BackHandler, KeyboardAvoidingView, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { colors, radius, spacing, StackScreen } from '../../components/screen';
import { Button, Chip, Field } from '../../components/ui';
import { authErrorMessage, emailPattern, useCancelAuth, useCompleteAuth } from '../../lib/auth-flow';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../providers/auth';

type Mode = 'sign-in' | 'sign-up';

export default function SignInScreen() {
  const { pendingSave, setPendingSave } = useAuth();
  // Back hệ thống hủy yêu cầu lưu rồi để bộ điều hướng quay về màn trước.
  useFocusEffect(useCallback(() => {
    const back = BackHandler.addEventListener('hardwareBackPress', () => {
      setPendingSave(null);
      return false;
    });
    return () => back.remove();
  }, [setPendingSave]));
  const complete = useCompleteAuth();
  const cancel = useCancelAuth();
  const [mode, setMode] = useState<Mode>('sign-in');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ email?: string; password?: string; form?: string }>({});
  const [busy, setBusy] = useState(false);
  const passwordRef = useRef<React.ComponentRef<typeof TextInput>>(null);

  const googleSignIn = async () => {
    if (!supabase || busy) return;
    setBusy(true);
    setErrors({});
    try {
      const redirectTo = 'campusbeat://auth/sign-in';
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google', options: { redirectTo, skipBrowserRedirect: true },
      });
      if (error) throw error;
      const result = await openAuthSessionAsync(data.url, redirectTo);
      if (result.type !== 'success') return;
      const callback = new URL(result.url);
      const code = callback.searchParams.get('code');
      if (!code || callback.pathname !== '/sign-in'
        || callback.protocol !== 'campusbeat:' || callback.hostname !== 'auth') {
        throw new Error('Invalid Google callback');
      }
      const session = await supabase.auth.exchangeCodeForSession(code);
      if (session.error) throw session.error;
      await complete();
    } catch {
      setErrors({ form: 'Không đăng nhập được bằng Google. Hãy thử lại.' });
    } finally {
      setBusy(false);
    }
  };

  const submit = async () => {
    const trimmed = email.trim().toLowerCase();
    const next: typeof errors = {};
    if (!emailPattern.test(trimmed)) next.email = 'Hãy nhập email hợp lệ.';
    if (password.length < 8) next.password = 'Mật khẩu cần ít nhất 8 ký tự.';
    setErrors(next);
    if (next.email || next.password || !supabase) return;

    setBusy(true);
    if (mode === 'sign-in') {
      const { error } = await supabase.auth.signInWithPassword({ email: trimmed, password });
      setBusy(false);
      if (!error) {
        await complete();
        return;
      }
      if (error.code === 'email_not_confirmed') {
        router.push({ pathname: '/auth/verify', params: { email: trimmed, sent: '0' } });
        return;
      }
      setErrors({ form: authErrorMessage(error) });
      return;
    }

    const { error } = await supabase.auth.signUp({ email: trimmed, password });
    setBusy(false);
    if (error) {
      setErrors({ form: authErrorMessage(error) });
      return;
    }
    // Luôn chuyển sang nhập mã, không cho biết email đã có tài khoản hay chưa.
    router.push({ pathname: '/auth/verify', params: { email: trimmed } });
  };

  return (
    <StackScreen title="Tài khoản" onBack={cancel}>
      <KeyboardAvoidingView behavior="height" style={styles.flex}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.logo} accessible={false}>
            <MaterialIcons name="graphic-eq" size={30} color={colors.surface} />
          </View>
          <Text accessibilityRole="header" style={styles.title}>{mode === 'sign-in' ? 'Đăng nhập' : 'Đăng ký'}</Text>
          <Text style={styles.secondary}>
            {pendingSave
              ? `Đăng nhập để lưu “${pendingSave.title || 'mục này'}” vào Thư viện.`
              : 'Đăng nhập để lưu và mở lại nội dung.'}
          </Text>

          <View style={styles.segment} accessibilityRole="tablist">
            <Chip label="Đăng nhập" selected={mode === 'sign-in'} onPress={() => { setMode('sign-in'); setErrors({}); }} />
            <Chip label="Đăng ký" selected={mode === 'sign-up'} onPress={() => { setMode('sign-up'); setErrors({}); }} />
          </View>

          <Field
            label="Email"
            value={email}
            onChangeText={setEmail}
            error={errors.email}
            placeholder="sinhvien@example.org"
            autoCapitalize="none"
            autoComplete="email"
            keyboardType="email-address"
            textContentType="emailAddress"
            returnKeyType="next"
            onSubmitEditing={() => passwordRef.current?.focus()}
          />
          <Field
            ref={passwordRef}
            label="Mật khẩu"
            value={password}
            onChangeText={setPassword}
            error={errors.password}
            placeholder="Ít nhất 8 ký tự"
            secureTextEntry
            autoComplete={mode === 'sign-in' ? 'current-password' : 'new-password'}
            returnKeyType="done"
            onSubmitEditing={() => void submit()}
          />
          {mode === 'sign-in' && <Button label="Quên mật khẩu?" variant="text" onPress={() => router.push('/auth/recover')} />}
          {errors.form && <Text accessibilityLiveRegion="assertive" style={styles.formError}>{errors.form}</Text>}

          <Button label={mode === 'sign-in' ? 'Đăng nhập' : 'Tạo tài khoản'} busy={busy} onPress={() => void submit()} />
          <Button label="Tiếp tục với Google" variant="text" disabled={busy} onPress={() => void googleSignIn()} />
          <Button label="Quay lại trang trước" variant="text" onPress={cancel} />
        </ScrollView>
      </KeyboardAvoidingView>
    </StackScreen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { padding: spacing.md, gap: spacing.md, paddingBottom: spacing.lg * 2 },
  logo: {
    width: 56,
    height: 56,
    borderRadius: 14,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { color: colors.text, fontSize: 30, fontWeight: '800' },
  secondary: { color: colors.muted, fontSize: 15 },
  segment: { flexDirection: 'row', gap: spacing.sm, padding: 4, borderRadius: radius, backgroundColor: colors.chip },
  formError: { color: colors.danger, fontSize: 15 },
});
