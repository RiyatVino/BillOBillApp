import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  BackHandler,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  fetchBannerMessages,
  fetchLastMonthBalance,
  fetchMaintenancePayments,
  fetchTillAprilMonthBalance,
  fetchTillAprilMonthBalanceNote,
  fetchTotalExpenses,
  fetchVendorContacts,
  VendorContact
} from '../services/sheets';

const bannerColors = [
  { background: '#e1f5fe', border: '#0288d1', text: '#01579b' }, // Light Blue
  { background: '#fce4ec', border: '#c2185b', text: '#880e4f' }, // Pink
  { background: '#e8f5e9', border: '#2e7d32', text: '#1b5e20' }, // Green
  { background: '#fff3e0', border: '#ef6c00', text: '#e65100' }, // Orange
  { background: '#ede7f6', border: '#5e35b1', text: '#4527a0' }, // Purple
];


export default function DashboardView() {
  const router = useRouter();
  const [bannerMessages, setBannerMessages] = useState<string[]>([]);
  const [bannerIndex, setBannerIndex] = useState(0);
  const [lastMonthBalance, setLastMonthBalance] = useState(0);
  const [tillAprilBalance, setTillAprilBalance] = useState(0);
  const [tillAprilNote, setTillAprilNote] = useState('');
  const [income, setIncome] = useState(0);
  const [expenses, setExpenses] = useState(0);
  const [currentBalance, setCurrentBalance] = useState(0);
  const [totalInHand, setTotalInHand] = useState(0);
  const [checkingLogin, setCheckingLogin] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const currentBannerStyle = bannerColors[bannerIndex % bannerColors.length];
  const [vendorContacts, setVendorContacts] = useState<VendorContact[]>([]);

  // Auto-rotate banner
  useEffect(() => {
    if (bannerMessages.length === 0) return;
    const interval = setInterval(() => {
      setBannerIndex((prev) => (prev + 1) % bannerMessages.length);
    }, 4000); // 4 seconds per message
    return () => clearInterval(interval);
  }, [bannerMessages]);

  useEffect(() => {
    const logoutConfirm = () => {
      Alert.alert('Logout', 'Do you want to logout?', [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Yes',
          onPress: async () => {
            await AsyncStorage.clear();
            router.replace('/');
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
        router.replace('/');
      });
    }
  }, []);

  useEffect(() => {
    const verifyLoginAndRole = async () => {
      const isLoggedIn = await AsyncStorage.getItem('isLoggedIn');
      const userRole = await AsyncStorage.getItem('userRole');
      if (isLoggedIn !== 'true') {
        router.replace('/');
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
        const [bannerData, lastBalance, tillAprilBalanceValue, fetchedTillAprilNote, incomeEntries, totalExpenses, vendorData] = await Promise.all([
          fetchBannerMessages(),
          fetchLastMonthBalance(),
          fetchTillAprilMonthBalance(),
          fetchTillAprilMonthBalanceNote(),
          fetchMaintenancePayments(),
          fetchTotalExpenses(),
          fetchVendorContacts(),
          
        ]);

        const thisMonth = new Date().getMonth();
        const thisYear = new Date().getFullYear();

        const thisMonthIncome = incomeEntries
          .filter((entry) => {
            const entryDate = new Date(entry.date);
            return entryDate.getMonth() === thisMonth && entryDate.getFullYear() === thisYear;
          })
          .reduce((sum, entry) => sum + entry.amountPaid, 0);

        const actualBalance = lastBalance + thisMonthIncome - totalExpenses;

        setBannerMessages(bannerData);
        setLastMonthBalance(lastBalance);
        setIncome(thisMonthIncome);
        setExpenses(totalExpenses);
        setCurrentBalance(actualBalance);
        setTillAprilBalance(tillAprilBalanceValue);
        setTillAprilNote(fetchedTillAprilNote);
        setTotalInHand(tillAprilBalanceValue + actualBalance);
        setVendorContacts(vendorData);
      } catch (error) {
        console.error('Error loading dashboard:', error);
      }
    };

    loadData();
  }, [checkingLogin]);

  if (checkingLogin) return <ActivityIndicator style={{ marginTop: 50 }} size="large" />;

  return (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={styles.container}>
        {/* 📝 Rotating Banner Card */}
        {bannerMessages.length > 0 && (
          <View style={[
            styles.bannerCard,
            {
              backgroundColor: currentBannerStyle.background,
              borderLeftColor: currentBannerStyle.border,
            },
          ]}>
            <Text style={[styles.bannerTitle, { color: currentBannerStyle.text }]}>📢 Important Note</Text>
            <Text style={[styles.bannerMessage, { color: currentBannerStyle.text }]}>
              {bannerMessages[bannerIndex]}
            </Text>
          </View>
        )}

        {/* 💼 Balance Summary */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>💼 Balance Summary</Text>
          <View style={styles.row}>
            <Text style={styles.label}>Last Month Closing:</Text>
            <Text style={styles.value}>₹{lastMonthBalance}</Text>
          </View>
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

        {/* 📅 Till April Summary */}
        <View style={[styles.card, { backgroundColor: '#fff3e0' }]}>
          <Text style={[styles.cardTitle, { color: '#ef6c00' }]}>📅 Till April Summary</Text>
          {tillAprilNote ? (
              <Text style={styles.noteText}>📝 {tillAprilNote}</Text>
                    ) : null}
          <View style={styles.row}>
            <Text style={[styles.label, { color: '#ef6c00' }]}>Till April Balance:</Text>
            <Text style={[styles.value, { color: '#ef6c00' }]}>₹{tillAprilBalance}</Text>
          </View>
        </View>

        {/* 📊 Final Overview */}
        <View style={[styles.card, { backgroundColor: '#e8f5e9' }]}>
          <Text style={[styles.cardTitle, { color: '#1b5e20' }]}>📊 Final Overview</Text>
          <View style={styles.row}>
            <Text style={[styles.label, { color: '#1b5e20' }]}>Till April Balance:</Text>
            <Text style={[styles.value, { color: '#1b5e20' }]}>₹{tillAprilBalance}</Text>
          </View>
          <View style={styles.row}>
            <Text style={[styles.label, { color: '#1b5e20' }]}>Actual Balance Now:</Text>
            <Text style={[styles.value, { color: '#1b5e20' }]}>₹{currentBalance}</Text>
          </View>
          <View style={[styles.row, { borderTopWidth: 1, borderTopColor: '#c8e6c9', paddingTop: 10, marginTop: 10 }]}>
            <Text style={[styles.label, { fontWeight: 'bold', color: '#2e7d32' }]}>Total Amount in Hand:</Text>
            <Text style={[styles.value, { fontWeight: 'bold', fontSize: 16, color: '#2e7d32' }]}>
              ₹{totalInHand}
            </Text>
          </View>
        </View>

        {/* 📞 Vendor Contacts */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>📞 Vendor Contacts</Text>

          {vendorContacts.length === 0 ? (
            <Text style={styles.noVendors}>No vendors available.</Text>
          ) : (
            <View style={styles.table}>
              {/* Table Header */}
              <View style={[styles.row, styles.headerRow]}>
                <Text style={[styles.cell, styles.headerText]}>Name</Text>
                <Text style={[styles.cell, styles.headerText]}>Category</Text>
                <Text style={[styles.cell, styles.headerText]}>Phone</Text>
              </View>

              {/* Table Rows */}
              {vendorContacts.map((vendor, index) => (
                <View
                  key={index}
                  style={[
                    styles.row,
                    { backgroundColor: index % 2 === 0 ? '#f2f9ff' : '#e6f2ff' },
                  ]}
                >
                  <Text style={styles.cell}>{vendor.name}</Text>
                  <Text style={styles.cell}>{vendor.category}</Text>
                  <Text style={[styles.cell, { color: '#1a73e8', fontWeight: '600' }]}>
                    {vendor.phone}
                  </Text>
                </View>
              ))}
            </View>
          )}
        </View>


        {/* 🔍 Actions */}
        <TouchableOpacity style={styles.button} onPress={() => router.push('/details')}>
          <Text style={styles.buttonText}>View More Details</Text>
        </TouchableOpacity>

        <TouchableOpacity style={[styles.button, styles.logoutButton]} onPress={async () => {
          await AsyncStorage.clear();
          router.replace('/');
        }}>
          <Text style={[styles.buttonText, { color: '#fff' }]}>Logout</Text>
        </TouchableOpacity>
      </ScrollView>

      {/* ➕ Admin FAB */}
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
  bannerCard: {
    backgroundColor: '#d1ecf1',
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
    borderLeftWidth: 5,
    borderLeftColor: '#0c5460',
    flexDirection: 'column',
    alignItems: 'flex-start',
    width: '100%',
  },
  bannerTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0c5460',
    marginBottom: 4,
  },
  bannerMessage: {
    fontSize: 16,
    color: '#0c5460',
    lineHeight: 22,
    flexWrap: 'wrap',
},
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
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
    paddingVertical: 4,
    paddingHorizontal: 4,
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
  
  noVendors: {
    color: '#888',
    fontStyle: 'italic',
  },
  table: {
    borderTopWidth: 1,
    borderTopColor: '#ccc',
  },
  headerRow: {
    backgroundColor: '#cce4ff',
  },
  cell: {
    flex: 1,
    fontSize: 14,
  },
  headerText: {
    fontWeight: '700',
    color: '#333',
  },
noteText: {
  marginTop: 6,
  fontStyle: 'italic',
  color: '#6a1b9a',
  fontSize: 13,
},
});
