import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Dimensions, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { fetchLiftDeposit, fetchVendorDetails, LiftDeposit, MonthlyData, Vendor } from '../services/NewSheet';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface Props {
  data: MonthlyData[];
}

const formatNumber = (num: number) => num.toLocaleString();

const MonthlyCardsView: React.FC<Props> = ({ data }) => {
  const router = useRouter();
  const [liftDeposit, setLiftDeposit] = useState<LiftDeposit>({ amount: 0, note: '' });
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [showVendors, setShowVendors] = useState(false);
  const [numColumns, setNumColumns] = useState(SCREEN_WIDTH < 768 ? 1 : 2);

  useEffect(() => {
    (async () => {
      const deposit = await fetchLiftDeposit();
      setLiftDeposit(deposit);

      const vendorData = await fetchVendorDetails();
      setVendors(vendorData);
    })();

    const subscription = Dimensions.addEventListener('change', ({ window }) => {
      setNumColumns(window.width < 768 ? 1 : 2);
    });

    return () => subscription?.remove();
  }, []);

  const currentBalance = data.length > 0 ? data[0].closingBalance : 0;

  const renderItem = ({ item, index }: { item: MonthlyData; index: number }) => {
    const highlight = isCurrentMonth(item.month);
    const isLoss = item.expenses > item.income;

    return (
      <View
        style={[
          styles.card,
          highlight ? styles.currentMonthCard : null,
          { flex: 1, margin: 8 }, // spacing between cards
        ]}
      >
        <View style={styles.monthRow}>
          <Text style={styles.monthText}>{item.month}</Text>
          {isLoss && (
            <View style={styles.lossBadge}>
              <Text style={styles.lossBadgeText}>Expenses &gt; Income</Text>
            </View>
          )}
        </View>

        <View style={styles.row}>
          <Text style={styles.label}>Opening:</Text>
          <Text style={styles.value}>₹{formatNumber(item.openingBalance)}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Income:</Text>
          <Text style={[styles.value, { color: '#4CAF50' }]}>
            +₹{formatNumber(item.income)}
          </Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Expenses:</Text>
          <Text style={[styles.value, { color: '#F44336' }]}>
            -₹{formatNumber(item.expenses)}
          </Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Closing:</Text>
          <Text style={styles.value}>₹{formatNumber(item.closingBalance)}</Text>
        </View>
        {item.notes ? (
          <View style={styles.notesContainer}>
            <Text style={styles.notesText}>{item.notes}</Text>
          </View>
        ) : null}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <FlatList
        data={data}
        renderItem={renderItem}
        keyExtractor={(item) => item.month}
        showsVerticalScrollIndicator={false}
        numColumns={numColumns}
        key={numColumns} // 🔑 force re-render when column count changes
        ListHeaderComponent={
          <>
            {/* Current Balance */}
            <View style={styles.currentBalanceCard}>
              <Text style={styles.currentBalanceTitle}>Current Balance in Hand</Text>
              <Text style={styles.currentBalanceAmount}>₹{formatNumber(currentBalance)}</Text>
            </View>

            {/* Detailed Expenses Card */}
            <TouchableOpacity
              style={styles.expenseCard}
              onPress={() => router.push('/details')}
            >
              <Text style={styles.expenseTitle}>View Detailed Expenses</Text>
              <Text style={styles.expenseSub}>Tap to see all monthly expenses</Text>
            </TouchableOpacity>

            {/* Lift Maintenance Card */}
            <View style={styles.liftCard}>
              <Text style={styles.liftTitle}>Lift Maintenance</Text>
              <Text style={styles.liftAmount}>₹{formatNumber(liftDeposit.amount)}</Text>
              {liftDeposit.note ? <Text style={styles.liftNote}>{liftDeposit.note}</Text> : null}

              {/* Vendor dropdown */}
              <TouchableOpacity
                style={styles.vendorToggle}
                onPress={() => setShowVendors(!showVendors)}
              >
                <Text style={styles.vendorToggleText}>
                  {showVendors ? 'Hide Vendor Details ▲' : 'Show Vendor Details ▼'}
                </Text>
              </TouchableOpacity>

              {showVendors &&
                vendors.map((vendor, index) => (
                  <View key={index} style={styles.vendorCard}>
                    <Text style={styles.vendorName}>{vendor.name}</Text>
                    <Text style={styles.vendorCategory}>{vendor.category}</Text>
                    <Text style={styles.vendorPhone}>{vendor.phone}</Text>
                  </View>
                ))}
            </View>
          </>
        }
        contentContainerStyle={{ paddingBottom: 24 }}
      />
    </View>
  );
};

const isCurrentMonth = (monthStr: string) => {
  const now = new Date();
  const [mon, yearStr] = monthStr.split('-').map(p => p.trim());
  return monthStringToIndex(mon) === now.getMonth() && parseInt(yearStr, 10) === now.getFullYear();
};

const monthStringToIndex = (mon: string) => {
  const months = [
    'Jan','Feb','Mar','Apr','May','Jun',
    'Jul','Aug','Sep','Oct','Nov','Dec'
  ];
  return months.indexOf(mon);
};

const styles = StyleSheet.create({
  container: { marginHorizontal: 8 },
  currentBalanceCard: { backgroundColor:'#E3F2FD', padding:16, borderRadius:12, marginBottom:12, alignItems:'center', elevation:2 },
  currentBalanceTitle: { fontSize:16, fontWeight:'700', color:'#1976D2', marginBottom:4 },
  currentBalanceAmount: { fontSize:20, fontWeight:'800', color:'#0D47A1' },

  card: { backgroundColor:'#fff', borderRadius:12, padding:16, elevation:3, shadowColor:'#000', shadowOpacity:0.1, shadowRadius:8, shadowOffset:{width:0,height:4} },
  currentMonthCard: { borderWidth:2, borderColor:'#1976D2', backgroundColor:'#E3F2FD' },
  monthRow: { flexDirection:'row', justifyContent:'space-between', alignItems:'center', marginBottom:12 },
  monthText: { fontSize:18, fontWeight:'700' },
  row: { flexDirection:'row', justifyContent:'space-between', marginBottom:6 },
  label: { fontSize:14, fontWeight:'500', color:'#555' },
  value: { fontSize:14, fontWeight:'600', color:'#333' },
  notesContainer: { marginTop:8, backgroundColor:'#BBDEFB', padding:8, borderRadius:8 },
  notesText: { fontSize:12, color:'#1976D2' },
  lossBadge: { backgroundColor:'#F44336', paddingHorizontal:6, paddingVertical:2, borderRadius:6 },
  lossBadgeText: { fontSize:10, fontWeight:'700', color:'#fff' },

  expenseCard: { backgroundColor:'#FFF3E0', padding:16, borderRadius:12, marginBottom:12, elevation:2 },
  expenseTitle: { fontSize:16, fontWeight:'700', color:'#FF9800', marginBottom:4 },
  expenseSub: { fontSize:12, color:'#555' },

  liftCard: { backgroundColor:'#E8F5E9', padding:16, borderRadius:12, marginBottom:16, elevation:2 },
  liftTitle: { fontSize:16, fontWeight:'700', color:'#4CAF50', marginBottom:8 },
  liftAmount: { fontSize:18, fontWeight:'800', color:'#388E3C', marginBottom:4 },
  liftNote: { fontSize:12, color:'#555', marginBottom:8 },

  vendorToggle: { marginTop:8 },
  vendorToggleText: { fontSize:14, fontWeight:'600', color:'#1976D2' },
  vendorCard: { backgroundColor:'#F1F8E9', padding:8, borderRadius:8, marginTop:4 },
  vendorName: { fontWeight:'700', color:'#33691E' },
  vendorCategory: { fontSize:12, color:'#558B2F' },
  vendorPhone: { fontSize:12, color:'#558B2F' },
});

export default MonthlyCardsView;
