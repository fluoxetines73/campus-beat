import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, Text } from 'react-native';

import { spacing, StackScreen } from '../../components/screen';
import { Button, Field } from '../../components/ui';
import { authErrorMessage, emailPattern } from '../../lib/auth-flow';
import { supabase } from '../../lib/supabase';

export default function RecoverPassword() {
  const [step, setStep] = useState<'email' | 'code' | 'password'>('email');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const address = email.trim().toLowerCase();

  const send = async () => {
    if (!supabase || busy) return;
    if (!emailPattern.test(address)) {
      setMessage('Hãy nhập email hợp lệ.');
      return;
    }
    setBusy(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(address);
      if (error) throw error;
      setCode('');
      setStep('code');
      setMessage('Nếu email đã đăng ký, bạn sẽ nhận được mã khôi phục.');
    } catch (error) {
      setMessage(authErrorMessage(error as Error));
    } finally {
      setBusy(false);
    }
  };

  const submit = async () => {
    if (!supabase || busy) return;
    setBusy(true);
    try {
      if (step === 'code') {
        const { error } = await supabase.auth.verifyOtp({ email: address, token: code, type: 'recovery' });
        if (error) throw error;
        setStep('password');
        setMessage('');
      } else {
        const { error } = await supabase.auth.updateUser({ password });
        if (error) throw error;
        router.dismissTo('/account');
      }
    } catch (error) {
      setMessage(authErrorMessage(error as Error));
    } finally {
      setBusy(false);
    }
  };

  return (
    <StackScreen title="Khôi phục mật khẩu">
      <ScrollView contentContainerStyle={{ padding: spacing.md, gap: spacing.md }} keyboardShouldPersistTaps="handled">
        {step === 'email' && <>
          <Field label="Email" autoCapitalize="none" keyboardType="email-address" value={email} onChangeText={setEmail} />
          <Button label="Gửi mã khôi phục" busy={busy} onPress={send} />
        </>}
        {step === 'code' && <>
          <Field label="Mã khôi phục" keyboardType="number-pad" maxLength={6} value={code}
            onChangeText={value => setCode(value.replace(/\D/g, ''))} />
          <Button label="Xác nhận mã" disabled={code.length !== 6} busy={busy} onPress={submit} />
          <Button label="Gửi lại mã" variant="text" disabled={busy} onPress={send} />
        </>}
        {step === 'password' && <>
          <Field label="Mật khẩu mới" secureTextEntry value={password} onChangeText={setPassword} placeholder="Ít nhất 8 ký tự" />
          <Button label="Đổi mật khẩu" disabled={password.length < 8} busy={busy} onPress={submit} />
        </>}
        {!!message && <Text accessibilityLiveRegion="polite">{message}</Text>}
      </ScrollView>
    </StackScreen>
  );
}
