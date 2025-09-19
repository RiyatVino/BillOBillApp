import React, { useEffect, useState } from "react";
import { ActivityIndicator, SafeAreaView, ScrollView, StyleSheet, Text } from "react-native";
import { useCart } from "../components/CartContext";
import { fetchMenu } from "../utils/sheets";
import MenuList from "../views/MenuList";

export default function Index() {
  const { menu, setMenu } = useCart();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadMenu() {
      try {
        const data = await fetchMenu();
        if (!data.length) setError("No menu available");
        else {
          setMenu(data.map((item) => ({ ...item, qty: 0 })));
          setError(null);
        }
      } catch {
        setError("Failed to load menu");
      } finally {
        setLoading(false);
      }
    }
    loadMenu();
  }, []);

  return (
    <SafeAreaView style={{ flex: 1, padding: 12 }}>
      <ScrollView>
        <Text style={styles.title}>Menu</Text>
        {loading ? (
          <ActivityIndicator size="large" />
        ) : error ? (
          <Text style={styles.error}>{error}</Text>
        ) : (
          <MenuList />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 24, fontWeight: "bold", marginBottom: 10 },
  error: { color: "red", marginVertical: 10 },
});
