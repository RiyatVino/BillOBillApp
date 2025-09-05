import React, { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useAuth } from '../hooks/useAuth';
import { ExpenseItem, fetchExpenseHistory, MonthGroup } from '../services/NewSheet';

export default function DetailsView() {
  const { checking } = useAuth();
  const [expenses, setExpenses] = useState<ExpenseItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [monthGroups, setMonthGroups] = useState<MonthGroup[]>([]);
  const [grandTotal, setGrandTotal] = useState(0);

  useEffect(() => {
    if (checking) return;
    (async () => {
      const data = await fetchExpenseHistory();
      setExpenses(data);
      groupByMonth(data);
      setLoading(false);
    })();
  }, [checking]);

  const groupByMonth = (data: ExpenseItem[]) => {
    const groups: { [key: string]: ExpenseItem[] } = {};
    data.forEach(item => {
      if (!groups[item.month]) groups[item.month] = [];
      groups[item.month].push(item);
    });

    const grouped: MonthGroup[] = Object.keys(groups)
      .sort((a, b) => new Date(b + '-01').getTime() - new Date(a + '-01').getTime())
      .map(month => {
        const items = groups[month].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
        const total = items.reduce((sum, i) => sum + i.amount, 0);
        return { month, items, total };
      });

    setMonthGroups(grouped);
    setGrandTotal(grouped.reduce((sum, g) => sum + g.total, 0));
  };

  if (checking || loading) {
    return (
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loaderText}>Loading expenses…</Text>
      </View>
    );
  }

  return (
    <View style={styles.root}>
      {/* Header */}
      <ScrollView
        style={styles.container}
        contentContainerStyle={{ paddingBottom: 32 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Overall Total */}
        <View style={styles.grandTotalCard}>
          <Text style={styles.grandTotal}>Overall Expense</Text>
          <Text style={styles.grandTotalValue}>₹{grandTotal.toLocaleString()}</Text>
        </View>

        {monthGroups.map(group => (
          <View key={group.month} style={styles.monthCard}>
            <View style={styles.monthHeaderRow}>
              <Text style={styles.monthHeader}>{group.month}</Text>
              <Text style={styles.monthTotal}>₹{group.total.toLocaleString()}</Text>
            </View>

            <FlatList
              data={group.items}
              keyExtractor={(item, index) => `${item.date}-${index}`}
              scrollEnabled={false}
              renderItem={({ item }) => (
                <View style={styles.row}>
                  <View style={styles.leftCol}>
                    <Text style={styles.date}>{item.date}</Text>
                    <Text style={styles.handler}>{item.handler}</Text>
                  </View>
                  <View style={styles.centerCol}>
                    <Text style={styles.desc}>{item.description}</Text>
                  </View>
                  <View style={styles.rightCol}>
                    <Text style={styles.amount}>₹{item.amount}</Text>
                  </View>
                </View>
              )}
            />
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F8F9FA' },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  headerTitle: { marginLeft: 12, fontSize: 17, fontWeight: '600', color: '#111' },

  loaderContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loaderText: { marginTop: 12, fontSize: 14, color: '#666' },

  container: { flex: 1, padding: 16 },

  grandTotalCard: {
    backgroundColor: '#FFF5F5',
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
  grandTotal: { fontSize: 14, fontWeight: '500', color: '#B71C1C', marginBottom: 4 },
  grandTotalValue: { fontSize: 22, fontWeight: '700', color: '#D32F2F' },

  monthCard: {
    backgroundColor: '#fff',
    padding: 14,
    borderRadius: 16,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
  },
  monthHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  monthHeader: { fontSize: 15, fontWeight: '600', color: '#222' },
  monthTotal: { fontSize: 15, fontWeight: '700', color: '#007AFF' },

  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#E5E5EA',
  },

  leftCol: { width: 80 },
  centerCol: { flex: 1, paddingHorizontal: 8 },
  rightCol: { width: 80, alignItems: 'flex-end' },

  date: { fontSize: 11, color: '#6e6e73' },
  handler: { fontSize: 12, fontWeight: '500', color: '#333' },
  desc: { fontSize: 13, color: '#111' },
  amount: { fontSize: 13, fontWeight: '600', color: '#000' },

  bill: {
    fontSize: 11,
    fontWeight: '600',
    textAlign: 'center',
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 2,
    overflow: 'hidden',
    marginTop: 4,
  },
  billYes: { backgroundColor: '#E6F4EA', color: '#1E7D32' },
  billNo: { backgroundColor: '#FDECEA', color: '#B71C1C' },
});
