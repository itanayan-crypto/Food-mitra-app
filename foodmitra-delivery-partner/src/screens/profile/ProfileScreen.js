import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import colors from '../../theme/colors';
import typography from '../../theme/typography';
import { useAuth } from '../../context/AuthContext';

const MENU = [
  { icon: 'person-outline', label: 'Personal details' },
  { icon: 'bicycle-outline', label: 'Vehicle & documents' },
  { icon: 'card-outline', label: 'Bank & payout details' },
  { icon: 'shield-checkmark-outline', label: 'Verification status' },
  { icon: 'notifications-outline', label: 'Notifications' },
  { icon: 'help-circle-outline', label: 'Help & support' },
];

export default function ProfileScreen() {
  const { partner, logout } = useAuth();

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 20, paddingTop: 60 }}>
      <View style={styles.avatarWrap}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{(partner?.name || 'P').charAt(0).toUpperCase()}</Text>
        </View>
        <Text style={styles.name}>{partner?.name || 'Partner'}</Text>
        <Text style={styles.email}>{partner?.email || partner?.phone || ''}</Text>
        {partner?.rating ? (
          <View style={styles.ratingRow}>
            <Ionicons name="star" size={14} color={colors.warning} />
            <Text style={styles.ratingText}>{partner.rating.toFixed?.(1) ?? partner.rating}</Text>
          </View>
        ) : null}
      </View>

      <View style={styles.menu}>
        {MENU.map((item) => (
          <TouchableOpacity key={item.label} style={styles.menuRow}>
            <Ionicons name={item.icon} size={20} color={colors.textMuted} />
            <Text style={styles.menuLabel}>{item.label}</Text>
            <Ionicons name="chevron-forward" size={18} color={colors.textFaint} />
          </TouchableOpacity>
        ))}
      </View>

      <TouchableOpacity style={styles.logoutBtn} onPress={logout}>
        <Ionicons name="log-out-outline" size={20} color={colors.danger} />
        <Text style={styles.logoutText}>Log out</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  avatarWrap: { alignItems: 'center', marginBottom: 32 },
  avatar: {
    width: 80, height: 80, borderRadius: 40, backgroundColor: colors.primary,
    alignItems: 'center', justifyContent: 'center', marginBottom: 12,
  },
  avatarText: { color: '#fff', fontSize: 32, fontWeight: '800' },
  name: { color: colors.text, ...typography.h3 },
  email: { color: colors.textMuted, ...typography.body, marginTop: 2 },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 8 },
  ratingText: { color: colors.textMuted, marginLeft: 4, ...typography.caption },
  menu: {
    backgroundColor: colors.surface, borderRadius: 14, borderWidth: 1, borderColor: colors.border,
    marginBottom: 24, overflow: 'hidden',
  },
  menuRow: {
    flexDirection: 'row', alignItems: 'center', paddingVertical: 14, paddingHorizontal: 16,
    borderBottomWidth: 1, borderBottomColor: colors.border, gap: 12,
  },
  menuLabel: { color: colors.text, flex: 1, marginLeft: 12, ...typography.body },
  logoutBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    borderWidth: 1.5, borderColor: colors.danger, borderRadius: 14, paddingVertical: 14, marginBottom: 40,
  },
  logoutText: { color: colors.danger, marginLeft: 8, fontWeight: '700' },
});
