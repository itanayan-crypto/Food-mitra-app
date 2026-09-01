import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, RefreshControl, Switch, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import colors from '../../theme/colors';
import typography from '../../theme/typography';
import { useAuth } from '../../context/AuthContext';
import { getAvailableOrders, acceptOrder } from '../../api/orders';
import { updateAvailability } from '../../api/profile';
import OrderCard from '../../components/OrderCard';

export default function HomeScreen({ navigation }) {
  const { partner } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [online, setOnline] = useState(!!partner?.isOnline);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    try {
      setError(null);
      const data = await getAvailableOrders();
      setOrders(data?.orders ?? data ?? []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const onRefresh = () => {
    setRefreshing(true);
    load();
  };

  const toggleOnline = async (val) => {
    setOnline(val);
    try {
      await updateAvailability(val);
    } catch (err) {
      setOnline(!val); // revert on failure
    }
  };

  const handleAccept = async (orderId) => {
    try {
      await acceptOrder(orderId);
      load();
      navigation.navigate('OrdersTab');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Hey {partner?.name?.split(' ')[0] || 'Partner'} 👋</Text>
          <Text style={styles.headerSub}>{online ? "You're online" : "You're offline"}</Text>
        </View>
        <View style={styles.onlineToggle}>
          <Switch
            value={online}
            onValueChange={toggleOnline}
            trackColor={{ false: colors.border, true: colors.primary }}
            thumbColor="#fff"
          />
        </View>
      </View>

      {!online ? (
        <View style={styles.offlineBanner}>
          <Ionicons name="power-outline" size={18} color={colors.textMuted} />
          <Text style={styles.offlineText}>Go online to start receiving delivery requests</Text>
        </View>
      ) : null}

      <Text style={styles.sectionTitle}>Available orders</Text>

      <FlatList
        data={orders}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={{ paddingBottom: 24 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
        renderItem={({ item }) => (
          <OrderCard
            order={item}
            onPress={() => navigation.navigate('OrderDetail', { orderId: item.id })}
            onAccept={() => handleAccept(item.id)}
          />
        )}
        ListEmptyComponent={
          !loading ? (
            <View style={styles.empty}>
              <Ionicons name="bicycle-outline" size={40} color={colors.textFaint} />
              <Text style={styles.emptyText}>
                {error ? error : online ? 'No orders available right now' : 'Go online to see orders'}
              </Text>
            </View>
          ) : null
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: 20, paddingTop: 60 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  greeting: { color: colors.text, ...typography.h3 },
  headerSub: { color: colors.textMuted, ...typography.caption, marginTop: 2 },
  onlineToggle: { flexDirection: 'row', alignItems: 'center' },
  offlineBanner: {
    flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: colors.surface,
    padding: 12, borderRadius: 12, marginBottom: 20, borderWidth: 1, borderColor: colors.border,
  },
  offlineText: { color: colors.textMuted, marginLeft: 8, flex: 1, fontSize: 13 },
  sectionTitle: { color: colors.text, ...typography.h3, marginBottom: 12 },
  empty: { alignItems: 'center', paddingTop: 60 },
  emptyText: { color: colors.textFaint, marginTop: 12, textAlign: 'center' },
});
