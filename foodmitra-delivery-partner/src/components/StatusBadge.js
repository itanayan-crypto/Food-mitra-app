import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import colors from '../theme/colors';

const STATUS_MAP = {
  pending: { label: 'Pending', color: colors.warning },
  accepted: { label: 'Accepted', color: colors.info },
  picked_up: { label: 'Picked up', color: colors.info },
  in_transit: { label: 'On the way', color: colors.info },
  delivered: { label: 'Delivered', color: colors.success },
  cancelled: { label: 'Cancelled', color: colors.danger },
};

export default function StatusBadge({ status }) {
  const meta = STATUS_MAP[status] || { label: status || 'Unknown', color: colors.textMuted };
  return (
    <View style={[styles.badge, { backgroundColor: `${meta.color}22`, borderColor: meta.color }]}>
      <View style={[styles.dot, { backgroundColor: meta.color }]} />
      <Text style={[styles.text, { color: meta.color }]}>{meta.label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  dot: { width: 6, height: 6, borderRadius: 3, marginRight: 6 },
  text: { fontSize: 12, fontWeight: '600' },
});
