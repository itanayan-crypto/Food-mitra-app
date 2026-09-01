import React, { useState } from 'react';
import { View, Text, StyleSheet, KeyboardAvoidingView, Platform } from 'react-native';
import { useAuth } from '../../context/AuthContext';
import colors from '../../theme/colors';
import typography from '../../theme/typography';
import TextField from '../../components/TextField';
import Button from '../../components/Button';

export default function OtpLoginScreen() {
  const { sendOtp, verifyOtp, authError } = useAuth();
  const [identifier, setIdentifier] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSend = async () => {
    setLoading(true);
    const ok = await sendOtp(identifier.trim());
    setLoading(false);
    if (ok) setOtpSent(true);
  };

  const handleVerify = async () => {
    setLoading(true);
    await verifyOtp(identifier.trim(), otp.trim());
    setLoading(false);
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.background }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={styles.container}>
        <Text style={styles.title}>{otpSent ? 'Enter OTP' : 'Log in with OTP'}</Text>
        <Text style={styles.sub}>
          {otpSent ? `We sent a code to ${identifier}` : 'Enter your registered phone number or email'}
        </Text>

        {!otpSent ? (
          <TextField
            label="Phone or Email"
            placeholder="9876543210 or you@example.com"
            value={identifier}
            onChangeText={setIdentifier}
            autoCapitalize="none"
          />
        ) : (
          <TextField
            label="OTP"
            placeholder="6-digit code"
            value={otp}
            onChangeText={setOtp}
            keyboardType="number-pad"
            maxLength={6}
          />
        )}

        {authError ? <Text style={styles.error}>{authError}</Text> : null}

        <Button
          title={otpSent ? 'Verify & continue' : 'Send OTP'}
          onPress={otpSent ? handleVerify : handleSend}
          loading={loading}
        />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, paddingTop: 80 },
  title: { color: colors.text, ...typography.h2, marginBottom: 8 },
  sub: { color: colors.textMuted, ...typography.body, marginBottom: 28 },
  error: { color: colors.danger, marginBottom: 12 },
});
