import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, Linking, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import colors from '../../theme/colors';
import typography from '../../theme/typography';
import StatusBadge from '../../components/StatusBadge';
import Button from '../../components/Button';
import { getOrderDetail, updateOrderStatus } from '../../api/orders';

const NEXT_STATUS = {
  accepted: 'picked_up',
  picked_up: 'in_transit',
  in_transit: 'delivered',
};

const NEXT_LABEL = {
  accepted: 'Mark as picked up',
  picked_up: 'Start delivery',
  in_transit: 'Mark as delivered',
};

export default function OrderDetailScreen({ route }) {
  const { orderId } = route.params;
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    try {
      setError(null);
      const data = await getOrderDetail(orderId);
      setOrder(data?.order ?? data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [orderId]);

  useEffect(() => {
    load();
  }, [load]);

  const handleAdvance = async () => {
    const next = NEXT_STATUS[order?.status];
    if (!next) return;
    setUpdating(true);
    try {
      await updateOrderStatus(orderId, next);
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdating(false);
    }
  };

  const callCustomer = () => {
    if (order?.customerPhone) Linking.openURL(`tel:${order.customerPhone}`);
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  if (error && !order) {
    return (
      <View style={styles.center}>
        <Text style={{ color: colors.danger }}>{error}</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 20, paddingTop: 60 }}>
      <View style={styles.headerRow}>
        <Text style={styles.orderId}>Order #{order?.orderNumber || order?.id}</Text>
        <StatusBadge status={order?.status} />
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeaderRow}>
          <Ionicons name="restaurant-outline" size={18} color={colors.primary} />
          <Text style={styles.sectionTitle}>Pickup</Text>
        </View>
        <Text style={styles.address}>{order?.pickupAddress || '—'}</Text>
        {order?.restaurantName ? <Text style={styles.subValue}>{order.restaurantName}</Text> : null}
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeaderRow}>
          <Ionicons name="location-outline" size={18} color={colors.primary} />
          <Text style={styles.sectionTitle}>Drop-off</Text>
        </View>
        <Text style={styles.address}>{order?.dropAddress || '—'}</Text>
        {order?.customerName ? <Text style={styles.subValue}>{order.customerName}</Text> : null}
      </View>

      <View style={styles.rowBetween}>
        <View style={styles.statBox}>
          <Text style={styles.statLabel}>Distance</Text>
          <Text style={styles.statValue}>{order?.distanceKm ? `${order.distanceKm} km` : '—'}</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statLabel}>You earn</Text>
          <Text style={[styles.statValue, { color: colors.primary }]}>₹{order?.deliveryFee ?? '—'}</Text>
        </View>
      </View>

      {order?.items?.length ? (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Items</Text>
          {order.items.map((item, idx) => (
            <View key={idx} style={styles.itemRow}>
              <Text style={styles.itemName}>{item.name}</Text>
              <Text style={styles.itemQty}>x{item.quantity}</Text>
            </View>
          ))}
        </View>
      ) : null}

      {order?.customerPhone ? (
        <TouchableOpacity style={styles.callBtn} onPress={callCustomer}>
          <Ionicons name="call-outline" size={18} color={colors.primary} />
          <Text style={styles.callText}>Call customer</Text>
        </TouchableOpacity>
      ) : null}

      {NEXT_STATUS[order?.status] ? (
        <Button
          title={NEXT_LABEL[order.status]}
          onPress={handleAdvance}
          loading={updating}
          style={{ marginTop: 24 }}
        />
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  center: { flex: 1, backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center' },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  orderId: { color: colors.text, ...typography.h3 },
  section: {
    backgroundColor: colors.surface, borderRadius: 14, padding: 16, marginBottom: 14,
    borderWidth: 1, borderColor: colors.border,
  },
  sectionHeaderRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8, gap: 8 },
  sectionTitle: { color: colors.text, ...typography.bodyBold, marginLeft: 8 },
  address: { color: colors.textMuted, ...typography.body, lineHeight: 20 },
  subValue: { color: colors.textFaint, ...typography.caption, marginTop: 4 },
  rowBetween: { flexDirection: 'row', gap: 12, marginBottom: 14 },
  statBox: {
    flex: 1, backgroundColor: colors.surface, borderRadius: 14, padding: 16,
    borderWidth: 1, borderColor: colors.border,
  },
  statLabel: { color: colors.textFaint, ...typography.caption, marginBottom: 4 },
  statValue: { color: colors.text, ...typography.h3 },
  itemRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6 },
  itemName: { color: colors.textMuted },
  itemQty: { color: colors.textFaint },
  callBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    borderWidth: 1.5, borderColor: colors.primary, borderRadius: 14, paddingVertical: 14, marginTop: 4,
  },
  callText: { color: colors.primary, marginLeft: 8, fontWeight: '700' },
});
