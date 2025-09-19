// /app/cartview.tsx
import React, { useRef } from "react";
import { FlatList, StyleSheet, Text, View } from "react-native";
import { useCart } from "../components/CartContext";

let tokenCounter = 1;

export default function Cartview() {
  const { menu } = useCart();
  const cart = menu.filter(item => (item.qty ?? 0) > 0);

  const tokenRef = useRef(tokenCounter++);
  const tokenNumber = tokenRef.current;

  const totals = cart.reduce(
    (acc, item) => {
      const qty = item.qty ?? 0;
      if (qty > 0) {
        const total = item.price * qty;
        const discount = (item.discount / 100) * total;
        const afterDiscount = total - discount;
        const gst = (item.gst / 100) * afterDiscount;
        acc.subTotal += total;
        acc.discount += discount;
        acc.gst += gst;
      }
      return acc;
    },
    { subTotal: 0, discount: 0, gst: 0 }
  );

  const finalTotal = totals.subTotal - totals.discount + totals.gst;

  const renderItem = ({ item }: { item: any }) => (
    <View style={styles.row}>
      <Text style={styles.cell}>{item.name} x {item.qty}</Text>
      <Text style={styles.cellRight}>₹{(item.price * (item.qty ?? 0)).toFixed(2)}</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Restaurant Name</Text>
      <Text style={styles.subHeader}>Token: R{tokenNumber}</Text>
      <Text style={styles.subHeader}>Date: {new Date().toLocaleString()}</Text>
      <View style={styles.separator} />

      <FlatList
        data={cart}
        renderItem={renderItem}
        keyExtractor={(_, i) => i.toString()}
        scrollEnabled={false} // list height adjusts automatically
      />

      <View style={styles.totalsContainer}>
        <View style={styles.row}><Text style={styles.cell}>Subtotal</Text><Text style={styles.cellRight}>₹{totals.subTotal.toFixed(2)}</Text></View>
        <View style={styles.row}><Text style={styles.cell}>Discount</Text><Text style={styles.cellRight}>-₹{totals.discount.toFixed(2)}</Text></View>
        <View style={styles.row}><Text style={styles.cell}>GST</Text><Text style={styles.cellRight}>₹{totals.gst.toFixed(2)}</Text></View>
        <View style={styles.row}><Text style={[styles.cell, styles.totalLabel]}>Grand Total</Text><Text style={[styles.cellRight, styles.totalLabel]}>₹{finalTotal.toFixed(2)}</Text></View>
      </View>

      <Text style={styles.footer}>Thank you! Visit Again</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff", padding: 16 },
  header: { fontSize: 20, fontWeight: "bold", textAlign: "center", marginBottom: 4 },
  subHeader: { fontSize: 14, textAlign: "center", marginBottom: 2 },
  separator: { borderBottomWidth: 1, borderBottomColor: "#ddd", marginVertical: 8 },
  row: { flexDirection: "row", justifyContent: "space-between", marginBottom: 4 },
  cell: { fontSize: 16 },
  cellRight: { fontSize: 16, textAlign: "right" },
  totalLabel: { fontWeight: "bold", fontSize: 18 },
  totalsContainer: { marginTop: 8 }, // no extra spacing; adjusts to product list
  footer: { marginTop: 16, fontSize: 14, textAlign: "center", fontStyle: "italic" },
});
