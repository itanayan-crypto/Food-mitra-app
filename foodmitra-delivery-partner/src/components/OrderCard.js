import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import colors from '../theme/colors';
import typography from '../theme/typography';
import StatusBadge from './StatusBadge';

export default function OrderCard({ order, onPress, onAccept }) {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.85}>
      <View style={styles.row}>
        <Text style={styles.orderId}>#{order.orderNumber || order.id}</Text>
        <StatusBadge status={order.status} />
      </View>

      <View style={styles.addressRow}>
        <Ionicons name="restaurant-outline" size={16} color={colors.textMuted} />
        <Text style={styles.addressText} numberOfLines={1}>{order.pickupAddress || 'Pickup location'}</Text>
      </View>
      <View style={styles.addressRow}>
        <Ionicons name="location-outline" size={16} color={colors.textMuted} />
        <Text style={styles.addressText} numberOfLines={1}>{order.dropAddress || 'Drop location'}</Text>
      </View>

      <View style={styles.footer}>
        <Text style={styles.distance}>{order.distanceKm ? `${order.distanceKm} km` : '—'}</Text>
        <Text style={styles.fee}>₹{order.deliveryFee ?? '—'}</Text>
        {onAccept ? (
          <TouchableOpacity style={styles.acceptBtn} onPress={onAccept}>
            <Text style={styles.acceptText}>Accept</Text>
          </TouchableOpacity>
        ) : null}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  orderId: { color: colors.text, ...typography.bodyBold },
  addressRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 6, gap: 8 },
  addressText: { color: colors.textMuted, ...typography.body, flex: 1, marginLeft: 6 },
  footer: { flexDirection: 'row', alignItems: 'center', marginTop: 8, gap: 12 },
  distance: { color: colors.textFaint, ...typography.caption },
  fee: { color: colors.primary, ...typography.bodyBold, flex: 1 },
  acceptBtn: { backgroundColor: colors.primary, paddingHorizontal: 16, paddingVertical: 8, borderRadius: 10 },
  acceptText: { color: '#fff', fontWeight: '700', fontSize: 13 },
});
