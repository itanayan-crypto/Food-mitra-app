import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import apiClient from '../../api/client';
import colors from '../../theme/colors';
import typography from '../../theme/typography';
import TextField from '../../components/TextField';
import Button from '../../components/Button';

// Partner signup — collects the basics; wire this up to your
// /delivery/auth/register endpoint (with document upload) on the backend.
export default function SignupScreen({ navigation }) {
  const [form, setForm] = useState({ name: '', email: '', phone: '', vehicleNumber: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const update = (key) => (val) => setForm((f) => ({ ...f, [key]: val }));

  const handleSubmit = async () => {
    setError(null);
    setLoading(true);
    try {
      await apiClient.post('/delivery/auth/register', form);
      Alert.alert('Application submitted', 'We will verify your details and get back to you.', [
        { text: 'OK', onPress: () => navigation.navigate('Login') },
      ]);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.background }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>Become a partner</Text>
        <Text style={styles.sub}>Fill in your details to apply for a delivery partner account.</Text>

        <TextField label="Full name" value={form.name} onChangeText={update('name')} />
        <TextField label="Email" value={form.email} onChangeText={update('email')} autoCapitalize="none" keyboardType="email-address" />
        <TextField label="Phone number" value={form.phone} onChangeText={update('phone')} keyboardType="phone-pad" />
        <TextField label="Vehicle number" value={form.vehicleNumber} onChangeText={update('vehicleNumber')} autoCapitalize="characters" />

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <Button title="Submit application" onPress={handleSubmit} loading={loading} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, padding: 24, paddingTop: 64 },
  title: { color: colors.text, ...typography.h2, marginBottom: 8 },
  sub: { color: colors.textMuted, ...typography.body, marginBottom: 28 },
  error: { color: colors.danger, marginBottom: 12 },
});
