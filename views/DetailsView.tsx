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

  // ✅ Calculate total
  const totalAmount = expenses.reduce((sum, e) => sum + Number(e.amount || 0), 0);

  
  return (
    <ScrollView contentContainerStyle={styles.container}>     
      {/* Detailed Expenses */}
      <Text style={styles.header}>📁 Over all Detailed Expenses</Text>
      <View style={styles.table}>
        <View style={styles.tableRowHeader}>
          <Text style={styles.cellHeaderSmall}>Handler</Text>
          <Text style={styles.cellHeaderSmall}>Desc</Text>
          <Text style={styles.cellHeaderSmall}>₹</Text>
          <Text style={styles.cellHeaderSmall}>Bill</Text>
          <Text style={styles.cellHeaderSmall}>Date</Text>
        </View>
        {expenses.map((e, idx) => (
          <View key={idx} style={styles.tableRow}>
            <Text style={styles.cellSmall}>{e.handler}</Text>
            <Text style={styles.cellSmall}>{e.description}</Text>
            <Text style={styles.cellSmall}>₹{e.amount}</Text>
            <Text style={styles.cellSmall}>{e.billAvailable}</Text>
            <Text style={styles.cellSmall}>{e.date}</Text>
          </View>
        ))}
        {/* ✅ Total row */}
        <View style={styles.tableRowTotal}>
          <Text style={styles.cellSmall}></Text>
          <Text style={styles.cellSmall}>Total</Text>
          <Text style={[styles.cellSmall, styles.totalAmount]}>₹{totalAmount}</Text>
          <Text style={styles.cellSmall}></Text>
          <Text style={styles.cellSmall}></Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    paddingBottom: 60,
    backgroundColor: '#f8f8f8',
  },
  header: {
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: 24,
    marginBottom: 12,
  },
  table: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 6,
    marginBottom: 20,
  },
  tableRowHeader: {
    flexDirection: 'row',
    backgroundColor: '#ddd',
    paddingVertical: 8,
  },
  tableRow: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderColor: '#eee',
    paddingVertical: 6,
  },
  cellHeader: {
    flex: 1,
    fontWeight: 'bold',
    textAlign: 'center',
    fontSize: 16,
  },
  cellHeaderSmall: {
    flex: 1,
    fontWeight: 'bold',
    textAlign: 'center',
    fontSize: 13,
  },
  cell: {
    flex: 1,
    textAlign: 'center',
    fontSize: 15,
    color: '#333',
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
    borderColor: '#999',
    paddingVertical: 8,
    backgroundColor: '#f0f0f0',
  },
  totalAmount: {
    fontWeight: 'bold',
    color: '#000',
  },
});
