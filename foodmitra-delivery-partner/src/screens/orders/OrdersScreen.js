import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, RefreshControl } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import colors from '../../theme/colors';
import typography from '../../theme/typography';
import { getActiveOrders, getOrderHistory } from '../../api/orders';
import OrderCard from '../../components/OrderCard';

const TABS = [
  { key: 'active', label: 'Active' },
  { key: 'history', label: 'History' },
];

export default function OrdersScreen({ navigation }) {
  const [tab, setTab] = useState('active');
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    try {
      setError(null);
      const data = tab === 'active' ? await getActiveOrders() : await getOrderHistory();
      setOrders(data?.orders ?? data ?? []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [tab]);

  useEffect(() => {
    setLoading(true);
    load();
  }, [load]);

  const onRefresh = () => {
    setRefreshing(true);
    load();
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Orders</Text>

      <View style={styles.tabs}>
        {TABS.map((t) => (
          <Text
            key={t.key}
            onPress={() => setTab(t.key)}
            style={[styles.tab, tab === t.key && styles.tabActive]}
          >
            {t.label}
          </Text>
        ))}
      </View>

      <FlatList
        data={orders}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={{ paddingBottom: 24 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
        renderItem={({ item }) => (
          <OrderCard order={item} onPress={() => navigation.navigate('OrderDetail', { orderId: item.id })} />
        )}
        ListEmptyComponent={
          !loading ? (
            <View style={styles.empty}>
              <Ionicons name="receipt-outline" size={40} color={colors.textFaint} />
              <Text style={styles.emptyText}>{error || `No ${tab} orders yet`}</Text>
            </View>
          ) : null
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: 20, paddingTop: 60 },
  title: { color: colors.text, ...typography.h2, marginBottom: 16 },
  tabs: { flexDirection: 'row', gap: 24, marginBottom: 16, borderBottomWidth: 1, borderBottomColor: colors.border },
  tab: {
    color: colors.textFaint, ...typography.bodyBold, paddingBottom: 10, marginRight: 24,
  },
  tabActive: { color: colors.primary, borderBottomWidth: 2, borderBottomColor: colors.primary },
  empty: { alignItems: 'center', paddingTop: 60 },
  emptyText: { color: colors.textFaint, marginTop: 12, textAlign: 'center' },
});
