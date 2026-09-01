import React, { useState } from 'react';
import { View, Text, StyleSheet, KeyboardAvoidingView, Platform, ScrollView, TouchableOpacity } from 'react-native';
import { useAuth } from '../../context/AuthContext';
import colors from '../../theme/colors';
import typography from '../../theme/typography';
import TextField from '../../components/TextField';
import Button from '../../components/Button';

export default function LoginScreen({ navigation }) {
  const { login, authError } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    setLoading(true);
    await login(email.trim(), password);
    setLoading(false);
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.background }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <View style={styles.logo}>
          <Text style={styles.logoEmoji}>🏍️</Text>
        </View>
        <Text style={styles.brand}>FOODMITRA / DELIVERY NETWORK</Text>
        <Text style={styles.headline}>Move food.{'\n'}Move forward.</Text>
        <Text style={styles.sub}>Your command center for every delivery, payout, and route.</Text>

        <View style={styles.form}>
          <TextField
            label="Email"
            placeholder="you@example.com"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
          />
          <TextField
            label="Password"
            placeholder="••••••••"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />
          {authError ? <Text style={styles.errorText}>{authError}</Text> : null}

          <Button title="Log in" onPress={handleLogin} loading={loading} style={{ marginTop: 8 }} />

          <TouchableOpacity onPress={() => navigation.navigate('OtpLogin')} style={styles.linkWrap}>
            <Text style={styles.link}>Log in with OTP instead</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity onPress={() => navigation.navigate('Signup')} style={styles.signupWrap}>
          <Text style={styles.signupText}>
            New partner? <Text style={styles.signupLink}>Sign up</Text>
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, padding: 24, paddingTop: 64, backgroundColor: colors.background },
  logo: {
    width: 64, height: 64, borderRadius: 18, backgroundColor: colors.primary,
    alignItems: 'center', justifyContent: 'center', marginBottom: 20,
  },
  logoEmoji: { fontSize: 30 },
  brand: { color: colors.textFaint, ...typography.caption, letterSpacing: 1, marginBottom: 12 },
  headline: { color: colors.text, ...typography.h1, marginBottom: 12 },
  sub: { color: colors.textMuted, ...typography.body, marginBottom: 32, lineHeight: 22 },
  form: { marginTop: 8 },
  errorText: { color: colors.danger, marginBottom: 12, ...typography.body },
  linkWrap: { marginTop: 16, alignItems: 'center' },
  link: { color: colors.primary, ...typography.bodyBold },
  signupWrap: { marginTop: 'auto', paddingTop: 32, alignItems: 'center' },
  signupText: { color: colors.textMuted },
  signupLink: { color: colors.primary, fontWeight: '700' },
});
