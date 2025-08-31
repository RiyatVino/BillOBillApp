import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';

import {
  ExpenseItem,
  fetchExpenseHistory,
  fetchExpenseSummary,
  fetchMaintenancePayments,
  PaymentEntry,
  SummaryExpense,
} from '../services/sheets';

export default function DetailsView() {
  const [payments, setPayments] = useState<PaymentEntry[]>([]);
  const [summary, setSummary] = useState<SummaryExpense[]>([]);
  const [expenses, setExpenses] = useState<ExpenseItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [checkingLogin, setCheckingLogin] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const verifyLogin = async () => {
      const isLoggedIn = await AsyncStorage.getItem('isLoggedIn');
      if (isLoggedIn !== 'true') {
        router.replace('/');
      } else {
        setCheckingLogin(false);
      }
    };
    verifyLogin();
  }, []);

  useEffect(() => {
    if (!checkingLogin) {
      (async () => {
        const [pays, sums, hist] = await Promise.all([
          fetchMaintenancePayments(),
          fetchExpenseSummary(),
          fetchExpenseHistory(),
        ]);
        setPayments(pays);
        setSummary(sums);
        setExpenses(hist);
        setLoading(false);
      })();
    }
  }, [checkingLogin]);

  if (checkingLogin || loading) {
    return <ActivityIndicator style={{ marginTop: 40 }} size="large" />;
  }

  // ✅ Group expenses by Month-Year
  const groupedByMonth: Record<string, ExpenseItem[]> = {};
  expenses.forEach((e) => {
    const dateObj = new Date(e.date);
    const monthKey = dateObj.toLocaleString('default', { month: 'long', year: 'numeric' });
    if (!groupedByMonth[monthKey]) groupedByMonth[monthKey] = [];
    groupedByMonth[monthKey].push(e);
  });

  // ✅ Sort months latest → oldest
  const sortedMonths = Object.keys(groupedByMonth).sort((a, b) => {
    const da = new Date(a);
    const db = new Date(b);
    return db.getTime() - da.getTime();
  });

  // ✅ Overall total
  const overallTotal = expenses.reduce((sum, e) => sum + Number(e.amount || 0), 0);

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.header}>📊 Monthly Expense Report</Text>

      {sortedMonths.map((month, idx) => {
        const items = groupedByMonth[month];
        const monthlyTotal = items.reduce((sum, e) => sum + Number(e.amount || 0), 0);

        return (
          <View key={idx} style={styles.monthCard}>
            {/* Month Header */}
            <Text style={styles.monthHeader}>{month}</Text>

            {/* Table */}
            <View style={styles.table}>
              <View style={styles.tableRowHeader}>
                <Text style={styles.cellHeaderSmall}>Handler</Text>
                <Text style={styles.cellHeaderSmall}>Desc</Text>
                <Text style={styles.cellHeaderSmall}>₹</Text>
                <Text style={styles.cellHeaderSmall}>Bill</Text>
                <Text style={styles.cellHeaderSmall}>Date</Text>
              </View>

              {items.map((e, i) => (
                <View key={i} style={styles.tableRow}>
                  <Text style={styles.cellSmall}>{e.handler}</Text>
                  <Text style={styles.cellSmall}>{e.description}</Text>
                  <Text style={styles.cellSmall}>₹{e.amount}</Text>
                  <Text style={styles.cellSmall}>{e.billAvailable}</Text>
                  <Text style={styles.cellSmall}>{e.date}</Text>
                </View>
              ))}

              {/* ✅ Monthly Total */}
              <View style={styles.tableRowTotal}>
                <Text style={styles.cellSmall}></Text>
                <Text style={styles.cellSmall}>Monthly Total</Text>
                <Text style={[styles.cellSmall, styles.totalAmount]}>₹{monthlyTotal}</Text>
                <Text style={styles.cellSmall}></Text>
                <Text style={styles.cellSmall}></Text>
              </View>
            </View>
          </View>
        );
      })}

      {/* ✅ Overall Total */}
      <View style={styles.overallBox}>
        <Text style={styles.overallText}>💰 Overall Total</Text>
        <Text style={styles.overallAmount}>₹{overallTotal}</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    paddingBottom: 80,
    backgroundColor: '#f9fafc',
  },
  header: {
    fontSize: 22,
    fontWeight: 'bold',
    marginVertical: 16,
    textAlign: 'center',
    color: '#1a237e',
  },
  monthCard: {
    marginBottom: 24,
    padding: 12,
    borderRadius: 12,
    backgroundColor: '#ffffff',
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 4,
  },
  monthHeader: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 10,
    color: '#0d47a1',
    textAlign: 'center',
  },
  table: {
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    overflow: 'hidden',
  },
  tableRowHeader: {
    flexDirection: 'row',
    backgroundColor: '#bbdefb',
    paddingVertical: 8,
  },
  tableRow: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderColor: '#eee',
    paddingVertical: 6,
    backgroundColor: '#fafafa',
  },
  cellHeaderSmall: {
    flex: 1,
    fontWeight: 'bold',
    textAlign: 'center',
    fontSize: 13,
    color: '#0d47a1',
  },
  cellSmall: {
    flex: 1,
    textAlign: 'center',
    fontSize: 13,
    color: '#444',
  },
  tableRowTotal: {
    flexDirection: 'row',
    borderTopWidth: 2,
    borderColor: '#90caf9',
    paddingVertical: 8,
    backgroundColor: '#e3f2fd',
  },
  totalAmount: {
    fontWeight: 'bold',
    color: '#0d47a1',
  },
  overallBox: {
    marginTop: 20,
    padding: 20,
    borderRadius: 12,
    backgroundColor: '#1a237e',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 6,
  },
  overallText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
  },
  overallAmount: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#ffeb3b',
    marginTop: 6,
  },
});
