import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import type { PaymentEntry } from '../services/sheets';

import {
  ActivityIndicator,
  Alert,
  Animated,
  BackHandler,
  Dimensions,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import {
  fetchBalanceSheet,
  fetchBannerMessages,
  fetchMaintenancePayments,
  fetchTotalExpenses,
} from '../services/sheets';

export default function DashboardView() {
  const router = useRouter();
  const [bannerMessage, setBannerMessage] = useState('');
  const [lastMonthBalance, setLastMonthBalance] = useState(0);
  const [tillApril, setTillApril] = useState(0);
  const [income, setIncome] = useState(0);
  const [expenses, setExpenses] = useState(0);
  const [currentBalance, setCurrentBalance] = useState(0);
  const [checkingLogin, setCheckingLogin] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [lastMonthNote, setLastMonthNote] = useState('');
  const [tillAprilNote, setTillAprilNote] = useState('');
  const translateX = useRef(new Animated.Value(Dimensions.get('window').width)).current;

  useEffect(() => {
    const logoutConfirm = () => {
      Alert.alert('Logout', 'Do you want to logout?', [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Yes',
          onPress: async () => {
            await AsyncStorage.removeItem('isLoggedIn');
            await AsyncStorage.removeItem('userRole');
            router.replace('/login');
          },
        },
      ]);
    };

    if (Platform.OS === 'android') {
      const backAction = () => {
        logoutConfirm();
        return true;
      };
      const backHandler = BackHandler.addEventListener('hardwareBackPress', backAction);
      return () => backHandler.remove();
    }

    if (Platform.OS === 'web') {
      const handleBeforeUnload = (e: BeforeUnloadEvent) => {
        localStorage.setItem('logoutOnReload', 'true');
        e.preventDefault();
        e.returnValue = '';
      };
      window.addEventListener('beforeunload', handleBeforeUnload);
      return () => window.removeEventListener('beforeunload', handleBeforeUnload);
    }
  }, []);

  useEffect(() => {
    const flag = localStorage.getItem('logoutOnReload');
    if (flag === 'true') {
      localStorage.removeItem('logoutOnReload');
      AsyncStorage.clear().then(() => {
        router.replace('/login');
      });
    }
  }, []);

  useEffect(() => {
    const verifyLoginAndRole = async () => {
      const isLoggedIn = await AsyncStorage.getItem('isLoggedIn');
      const userRole = await AsyncStorage.getItem('userRole');

      if (isLoggedIn !== 'true') {
        router.replace('/login');
      } else {
        setIsAdmin(userRole === 'admin');
        setCheckingLogin(false);
      }
    };

    verifyLoginAndRole();
  }, []);

  useEffect(() => {
    if (checkingLogin) return;

    const loadData = async () => {
      try {
        const [bannerData, balanceData, incomeEntries, totalExpenses] = await Promise.all([
          fetchBannerMessages(),
          fetchBalanceSheet(),
          fetchMaintenancePayments(),
          fetchTotalExpenses(),
        ]);

        const currentMonth = new Date().getMonth();
        const currentYear = new Date().getFullYear();

        const thisMonthIncome = incomeEntries
          .filter((entry: PaymentEntry) => {
            const entryDate = new Date(entry.date);
            return (
              entryDate.getMonth() === currentMonth &&
              entryDate.getFullYear() === currentYear
            );
          })
          .reduce((sum, entry) => sum + entry.amountPaid, 0);

        const actualBalance = balanceData.lastMonth + thisMonthIncome - totalExpenses;

        setBannerMessage(bannerData.join('   ✦   '));
        setLastMonthBalance(balanceData.lastMonth);
        setTillApril(balanceData.tillApril);
        setLastMonthNote(balanceData.lastMonthNote || '');
        setTillAprilNote(balanceData.tillAprilNote || '');
        setIncome(thisMonthIncome);
        setExpenses(totalExpenses);
        setCurrentBalance(actualBalance);
      } catch (error) {
        console.error('Error loading dashboard data:', error);
      }
    };

    loadData();
  }, [checkingLogin]);

  useEffect(() => {
    if (!bannerMessage) return;
    Animated.loop(
      Animated.timing(translateX, {
        toValue: -bannerMessage.length * 9,
        duration: 20000,
        useNativeDriver: true,
      })
    ).start();
  }, [bannerMessage]);

  if (checkingLogin) return <ActivityIndicator style={{ marginTop: 50 }} size="large" />;

  return (
  <View style={{ flex: 1 }}>
    <ScrollView contentContainerStyle={styles.container}>
      {/* 📰 Banner */}
      <View style={styles.bannerContainer}>
        <Animated.Text
          style={[styles.bannerText, { transform: [{ translateX }] }]}
          numberOfLines={1}
        >
          {bannerMessage}
        </Animated.Text>
      </View>

      {/* 📆 Till April Summary */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>📅 Till April Summary</Text>
        <View style={styles.row}>
          <Text style={styles.label}>Till April Total:</Text>
          <Text style={styles.value}>₹{tillApril}</Text>
        </View>
        {tillAprilNote ? <Text style={styles.note}>📝 {tillAprilNote}</Text> : null}
      </View>

      {/* 💼 Balance Summary */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>💼 Balance Summary</Text>

        <View style={styles.row}>
          <Text style={styles.label}>Last Month Closing:</Text>
          <Text style={styles.value}>₹{lastMonthBalance}</Text>
        </View>
        {lastMonthNote ? <Text style={styles.note}>📝 {lastMonthNote}</Text> : null}

        <View style={styles.row}>
          <Text style={styles.label}>This Month Income:</Text>
          <Text style={styles.value}>₹{income}</Text>
        </View>

        <View style={styles.row}>
          <Text style={styles.label}>This Month Expenses:</Text>
          <Text style={styles.value}>₹{expenses}</Text>
        </View>

        <View style={styles.row}>
          <Text style={[styles.label, { fontWeight: 'bold' }]}>Actual Balance Now:</Text>
          <Text style={[styles.value, { color: '#2e7d32', fontWeight: 'bold' }]}>
            ₹{currentBalance}
          </Text>
        </View>
      </View>

      {/* 🔍 Details */}
      <TouchableOpacity style={styles.button} onPress={() => router.push('/details')}>
        <Text style={styles.buttonText}>View More Details</Text>
      </TouchableOpacity>

      {/* 🚪 Logout */}
      <TouchableOpacity
        style={[styles.button, styles.logoutButton]}
        onPress={async () => {
          await AsyncStorage.removeItem('isLoggedIn');
          await AsyncStorage.removeItem('userRole');
          router.replace('/login');
        }}
      >
        <Text style={[styles.buttonText, { color: '#fff' }]}>Logout</Text>
      </TouchableOpacity>
    </ScrollView>

    {/* ➕ FAB */}
    {isAdmin && (
      <TouchableOpacity style={styles.fab} onPress={() => router.push('/admin')}>
        <Text style={styles.fabText}>＋</Text>
      </TouchableOpacity>
    )}
  </View>
);
}

const styles = StyleSheet.create({
  container: {
    padding: 24,
    backgroundColor: '#f0f4f8',
    flexGrow: 1,
  },
  bannerContainer: {
    height: 40,
    backgroundColor: '#e3f2fd',
    borderRadius: 10,
    justifyContent: 'center',
    paddingHorizontal: 10,
    marginBottom: 24,
    overflow: 'hidden',
    elevation: 2,
  },
  bannerText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#0d47a1',
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 32,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
    color: '#333',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 6,
  },
  label: {
    fontSize: 15,
    color: '#555',
  },
  value: {
    fontSize: 15,
    fontWeight: '600',
    color: '#000',
  },
  note: {
    fontSize: 13,
    color: '#777',
    fontStyle: 'italic',
    marginBottom: 6,
    marginLeft: 6,
  },
  button: {
    backgroundColor: '#2196f3',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 12,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  logoutButton: {
    backgroundColor: '#f44336',
  },
  fab: {
    position: 'absolute',
    top: 20,
    right: 20,
    backgroundColor: '#2196f3',
    borderRadius: 30,
    width: 50,
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
  },
  fabText: {
    fontSize: 26,
    color: 'white',
  },
});
