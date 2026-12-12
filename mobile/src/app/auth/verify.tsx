// S09 · Xác nhận email bằng mã OTP 6 chữ số. App không mở deep link trong thư.
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { AppState, KeyboardAvoidingView, ScrollView, StyleSheet, Text, View } from 'react-native';

import { colors, radius, spacing, StackScreen } from '../../components/screen';
import { Button, Field } from '../../components/ui';
import { authErrorMessage, useCancelAuth, useCompleteAuth } from '../../lib/auth-flow';
import { supabase } from '../../lib/supabase';

const RESEND_SECONDS = 60;
const CODE_LENGTH = 6;

export default function VerifyScreen() {
  const { email = '', sent } = useLocalSearchParams<{ email: string; sent?: string }>();
  const complete = useCompleteAuth();
  const cancel = useCancelAuth();
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [resending, setResending] = useState(false);
  const [deadline, setDeadline] = useState(() => sent === '0' ? 0 : Date.now() + RESEND_SECONDS * 1000);
  const [now, setNow] = useState(Date.now);
  const cooldown = Math.max(0, Math.ceil((deadline - now) / 1000));

  const waiting = cooldown > 0;
  useEffect(() => {
    if (!waiting) return;
    const update = () => setNow(Date.now());
    const timer = setInterval(update, 1000);
    const subscription = AppState.addEventListener('change', update);
    return () => {
      clearInterval(timer);
      subscription.remove();
    };
  }, [waiting]);

  const verify = async () => {
    // Giữ nguyên chuỗi, kể cả số 0 ở đầu.
    const token = code.replace(/\D/g, '');
    if (token.length !== CODE_LENGTH) {
      setError(`Hãy nhập đủ ${CODE_LENGTH} chữ số.`);
      return;
    }
    if (!supabase) return;
    setBusy(true);
    setError(null);
    const { error: verifyError } = await supabase.auth.verifyOtp({ email, token, type: 'email' });
    setBusy(false);
    if (verifyError) {
      const transient = ['over_request_rate_limit', 'over_email_send_rate_limit'].includes(verifyError.code ?? '')
        || /network|fetch/i.test(verifyError.message);
      setError(transient ? authErrorMessage(verifyError) : 'Mã không đúng hoặc đã hết hạn.');
      return;
    }
    await complete();
  };

  const resend = async () => {
    if (!supabase || resending || cooldown > 0) return;
    setResending(true);
    setError(null);
    setInfo(null);
    const { error: resendError } = await supabase.auth.resend({ email, type: 'signup' });
    setResending(false);
    if (resendError) {
      setError(authErrorMessage(resendError));
      return;
    }
    setInfo('Đã gửi mã mới. Hãy kiểm tra hộp thư.');
    const start = Date.now();
    setNow(start);
    setDeadline(start + RESEND_SECONDS * 1000);
  };

  return (
    <StackScreen title="Tài khoản" onBack={cancel}>
      <KeyboardAvoidingView behavior="height" style={styles.flex}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.icon} accessible={false}>
            <MaterialIcons name="mail-outline" size={30} color={colors.accent} />
          </View>
          <Text accessibilityRole="header" style={styles.title}>Xác nhận email</Text>
          <Text style={styles.secondary}>
            Nhập mã {CODE_LENGTH} chữ số được gửi đến <Text style={styles.email}>{email}</Text>
          </Text>

          <Field
            label="Mã xác nhận"
            value={code}
            onChangeText={(text) => setCode(text.replace(/\D/g, '').slice(0, CODE_LENGTH))}
            error={error}
            keyboardType="number-pad"
            autoComplete="one-time-code"
            textContentType="oneTimeCode"
            maxLength={CODE_LENGTH}
            placeholder="000000"
            returnKeyType="done"
            onSubmitEditing={() => void verify()}
            style={styles.code}
          />
          {info && <Text accessibilityLiveRegion="polite" style={styles.info}>{info}</Text>}

          <Button label="Xác nhận" busy={busy} onPress={() => void verify()} />
          <Button
            label={cooldown > 0 ? `Gửi lại mã sau ${cooldown} giây` : 'Gửi lại mã'}
            variant="text"
            busy={resending}
            disabled={cooldown > 0}
            onPress={() => void resend()}
          />
          <Button label="Hủy" variant="text" onPress={cancel} style={styles.cancel} />
        </ScrollView>
      </KeyboardAvoidingView>
    </StackScreen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { padding: spacing.md, gap: spacing.md, paddingBottom: spacing.lg * 2 },
  icon: {
    width: 56,
    height: 56,
    borderRadius: 14,
    backgroundColor: colors.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { color: colors.text, fontSize: 30, fontWeight: '800' },
  secondary: { color: colors.muted, fontSize: 15 },
  email: { color: colors.text, fontWeight: '700' },
  code: { fontSize: 28, letterSpacing: 12, textAlign: 'center', fontWeight: '700', borderRadius: radius },
  info: { color: colors.success, fontSize: 15 },
  cancel: { opacity: 0.8 },
});
