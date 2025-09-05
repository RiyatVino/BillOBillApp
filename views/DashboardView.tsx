import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useAuth } from '../hooks/useAuth';
import {
  Announcement,
  fetchAllMonthlyData,
  fetchAnnouncements,
  fetchVendorDetails,
  MonthlyData,
  Vendor,
} from '../services/NewSheet';
import AnnouncementCarousel from './AnnouncementCarousel';
import MonthlyCardsView from './MonthlyCardsView';

export default function DashboardView() {
  const { checking } = useAuth();
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [monthlyData, setMonthlyData] = useState<MonthlyData[]>([]);
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedVendor, setSelectedVendor] = useState<Vendor | null>(null);
  const router = useRouter();

  useEffect(() => {
    if (checking) return;
    (async () => {
      const ann = await fetchAnnouncements();
      const allData = await fetchAllMonthlyData();
      const vendorList = await fetchVendorDetails();

      const now = new Date();
      const filtered = allData
        .filter(d => {
          const [monStr, yearStr] = d.month.split('-').map(s => s.trim());
          const monthIndex = monthStringToIndex(monStr);
          const year = parseInt(yearStr, 10);
          return year < now.getFullYear() || (year === now.getFullYear() && monthIndex <= now.getMonth());
        })
        .sort((a, b) => {
          const [aMon, aYear] = a.month.split('-').map(s => s.trim());
          const [bMon, bYear] = b.month.split('-').map(s => s.trim());
          return (
            new Date(bYear + '-' + (monthStringToIndex(bMon) + 1) + '-01').getTime() -
            new Date(aYear + '-' + (monthStringToIndex(aMon) + 1) + '-01').getTime()
          );
        });

      setAnnouncements(ann);
      setMonthlyData(filtered);
      setVendors(vendorList);
      setLoading(false);
    })();
  }, [checking]);

  const handleLogout = async () => {
    await AsyncStorage.removeItem('isLoggedIn');
    await AsyncStorage.removeItem('userRole');
    router.replace('/');
  };

  if (checking || loading) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 40 }}>
      <AnnouncementCarousel announcements={announcements} autoPlayInterval={4000} />
      <MonthlyCardsView data={monthlyData} />

      {/* ✅ Vendor Details Section */}
      <View style={styles.vendorCard}>
        <Text style={styles.sectionTitle}>Vendor Details</Text>
        {vendors.map(vendor => (
          <TouchableOpacity
            key={vendor.id}
            style={styles.vendorItem}
            onPress={() => setSelectedVendor(vendor)}
          >
            <Text style={styles.vendorName}>{vendor.name}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Logout as a styled button */}
      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity>

      {/* ✅ Vendor Popup Modal */}
      <Modal
        visible={!!selectedVendor}
        transparent
        animationType="fade"
        onRequestClose={() => setSelectedVendor(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>{selectedVendor?.name}</Text>
            <Text style={styles.modalPhone}>{selectedVendor?.phone}</Text>

            <Pressable style={styles.closeButton} onPress={() => setSelectedVendor(null)}>
              <Text style={styles.closeButtonText}>Close</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const monthStringToIndex = (mon: string) =>
  ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].indexOf(mon);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f9f9f9' },
  loader: { flex: 1, justifyContent: 'center', alignItems: 'center' },

  vendorCard: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginTop: 20,
    padding: 16,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 12,
    color: '#111',
  },
  vendorItem: {
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#e6e6e6',
  },
  vendorName: {
    fontSize: 17,
    color: '#007AFF',
    fontWeight: '500',
  },

  logoutButton: {
    backgroundColor: '#FF3B30',
    marginHorizontal: 16,
    marginTop: 24,
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
    shadowColor: '#FF3B30',
    shadowOpacity: 0.2,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
  },
  logoutText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '600',
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  modalContent: {
    width: '100%',
    backgroundColor: '#fff',
    padding: 24,
    borderRadius: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 10,
    color: '#111',
  },
  modalPhone: {
    fontSize: 30,
    fontWeight: '700',
    marginBottom: 24,
    color: '#34C759',
  },
  closeButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 12,
    paddingHorizontal: 32,
    borderRadius: 12,
  },
  closeButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
});
