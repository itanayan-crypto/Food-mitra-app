import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import colors from '../theme/colors';
import typography from '../theme/typography';

export default function EarningsSummaryCard({ title, amount, subtitle }) {
  return (
    <LinearGradient
      colors={[colors.primary, colors.primaryDark]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.card}
    >
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.amount}>₹{amount}</Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 18, padding: 20, marginBottom: 16 },
  title: { color: '#FFE4D6', ...typography.caption, textTransform: 'uppercase', letterSpacing: 0.5 },
  amount: { color: '#fff', ...typography.h1, marginTop: 6 },
  subtitle: { color: '#FFE4D6', ...typography.caption, marginTop: 4 },
});
