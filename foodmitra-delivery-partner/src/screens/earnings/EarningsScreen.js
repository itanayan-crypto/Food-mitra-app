import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl, ActivityIndicator } from 'react-native';
import colors from '../../theme/colors';
import typography from '../../theme/typography';
import EarningsSummaryCard from '../../components/EarningsSummaryCard';
import { getEarningsSummary, getEarningsHistory } from '../../api/earnings';

export default function EarningsScreen() {
  const [summary, setSummary] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    try {
      setError(null);
      const [summaryData, historyData] = await Promise.all([getEarningsSummary(), getEarningsHistory()]);
      setSummary(summaryData);
      setHistory(historyData?.entries ?? historyData ?? []);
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

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ padding: 20, paddingTop: 60 }}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
    >
      <Text style={styles.title}>Earnings</Text>

      <EarningsSummaryCard
        title="Today's earnings"
        amount={summary?.today ?? 0}
        subtitle={summary?.todayDeliveries ? `${summary.todayDeliveries} deliveries` : undefined}
      />

      <View style={styles.rowBetween}>
        <View style={styles.statBox}>
          <Text style={styles.statLabel}>This week</Text>
          <Text style={styles.statValue}>₹{summary?.week ?? 0}</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statLabel}>This month</Text>
          <Text style={styles.statValue}>₹{summary?.month ?? 0}</Text>
        </View>
      </View>

      <Text style={styles.sectionTitle}>Recent payouts</Text>
      {error ? (
        <Text style={styles.emptyText}>{error}</Text>
      ) : history.length === 0 ? (
        <Text style={styles.emptyText}>No earnings history yet</Text>
      ) : (
        history.map((entry, idx) => (
          <View key={idx} style={styles.historyRow}>
            <View>
              <Text style={styles.historyLabel}>{entry.label || entry.date}</Text>
              <Text style={styles.historySub}>{entry.deliveries ? `${entry.deliveries} deliveries` : ''}</Text>
            </View>
            <Text style={styles.historyAmount}>₹{entry.amount}</Text>
          </View>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  center: { flex: 1, backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center' },
  title: { color: colors.text, ...typography.h2, marginBottom: 20 },
  rowBetween: { flexDirection: 'row', gap: 12, marginBottom: 24 },
  statBox: {
    flex: 1, backgroundColor: colors.surface, borderRadius: 14, padding: 16,
    borderWidth: 1, borderColor: colors.border,
  },
  statLabel: { color: colors.textFaint, ...typography.caption, marginBottom: 4 },
  statValue: { color: colors.text, ...typography.h3 },
  sectionTitle: { color: colors.text, ...typography.bodyBold, marginBottom: 12 },
  historyRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  historyLabel: { color: colors.text, ...typography.body },
  historySub: { color: colors.textFaint, ...typography.caption, marginTop: 2 },
  historyAmount: { color: colors.primary, ...typography.bodyBold },
  emptyText: { color: colors.textFaint, textAlign: 'center', marginTop: 20 },
});
