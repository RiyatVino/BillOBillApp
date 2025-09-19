// /views/MenuList.tsx
import { useRouter } from "expo-router";
import React from "react";
import {
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import { useCart } from "../components/CartContext";

const placeholder = require("../assets/images/placeholder.png");

export default function MenuList() {
  const { menu, setMenu } = useCart();
  const router = useRouter();
  const { width } = useWindowDimensions();

  // Responsive columns
  const columns = width > 600 ? 3 : 2;
  const spacing = 24;
  const CARD_WIDTH = (width - spacing * (columns + 1)) / columns;

  // Quantity handlers
  const updateQty = (index: number, delta: number) => {
    setMenu(prev =>
      prev.map((item, i) =>
        i === index ? { ...item, qty: Math.max(0, (item.qty ?? 0) + delta) } : item
      )
    );
  };
  const resetMenu = () => setMenu(prev => prev.map(item => ({ ...item, qty: 0 })));

  const colors = ["#fce4ec", "#f3e5f5", "#e8eaf6", "#e0f7fa", "#f1f8e9"];
  const cart = menu.filter(item => (item.qty ?? 0) > 0);

  return (
    <View style={{ flex: 1 }}>
      {/* Reset button */}
      <Pressable style={styles.resetButton} onPress={resetMenu}>
        <Text style={styles.resetText}>Reset All</Text>
      </Pressable>

      {/* Menu Grid */}
      <FlatList
        data={menu}
        key={columns} // 🔑 Force re-render when numColumns changes
        renderItem={({ item, index }) => {
          const bgColor = colors[index % colors.length];
          return (
            <Pressable
              style={({ pressed }) => [
                styles.card,
                { backgroundColor: bgColor, width: CARD_WIDTH, opacity: pressed ? 0.8 : 1 },
              ]}
            >
              <Image
//source={item.image ? { uri: item.image } : placeholder}
                source={placeholder}
                style={[styles.image]}
              />
              <Text style={styles.name}>{item.name}</Text>
              <Text style={styles.price}>₹{item.price.toFixed(2)}</Text>
              <Text style={styles.info}>GST: {item.gst}% | Discount: {item.discount}%</Text>

              {/* Quantity row */}
              <View style={styles.qtyRow}>
                <Pressable
                  style={({ pressed }) => [
                    styles.qtyBtn,
                    { backgroundColor: pressed ? "#ddd" : "#fff" },
                  ]}
                  onPress={() => updateQty(index, -1)}
                >
                  <Text style={styles.qtyBtnText}>-</Text>
                </Pressable>
                <Text style={styles.qty}>{item.qty ?? 0}</Text>
                <Pressable
                  style={({ pressed }) => [
                    styles.qtyBtn,
                    { backgroundColor: pressed ? "#ddd" : "#fff" },
                  ]}
                  onPress={() => updateQty(index, 1)}
                >
                  <Text style={styles.qtyBtnText}>+</Text>
                </Pressable>
              </View>
            </Pressable>
          );
        }}
        keyExtractor={(_, i) => i.toString()}
        numColumns={columns}
        columnWrapperStyle={{ justifyContent: "space-between", marginBottom: 16 }}
        contentContainerStyle={{ padding: spacing / 2, paddingBottom: 100 }}
      />

      {/* Floating Cart Button */}
      {cart.length > 0 && (
        <Pressable style={styles.cartButton} onPress={() => router.push("/cartview")}>
          <Text style={styles.cartButtonText}>🛒 Cart ({cart.length})</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    padding: 12,
    elevation: 3,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 1 },
    shadowRadius: 3,
  },
  image: { width: 50, height: 50, borderRadius: 10, marginBottom: 8, resizeMode: "cover" },
  name: { fontSize: 16, fontWeight: "bold", color: "#333", marginBottom: 4 },
  price: { fontSize: 15, color: "#555", fontWeight: "600", marginBottom: 2 },
  info: { fontSize: 13, color: "#666", marginBottom: 10 },
  qtyRow: { flexDirection: "row", alignItems: "center", justifyContent: "center" },
  qtyBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
    marginHorizontal: 4,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 1 },
    shadowRadius: 2,
  },
  qtyBtnText: { color: "#333", fontSize: 18, fontWeight: "bold" },
  qty: { marginHorizontal: 8, fontSize: 16, fontWeight: "600", color: "#333" },
  resetButton: {
    backgroundColor: "#e74c3c",
    padding: 10,
    borderRadius: 8,
    margin: 12,
    alignItems: "center",
  },
  resetText: { color: "#fff", fontWeight: "bold" },
  cartButton: {
    position: "absolute",
    bottom: 20,
    right: 20,
    backgroundColor: "#27ae60",
    padding: 12,
    borderRadius: 30,
  },
  cartButtonText: { color: "#fff", fontSize: 16, fontWeight: "bold" },
  
});
