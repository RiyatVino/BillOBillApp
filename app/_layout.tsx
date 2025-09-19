import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { CartProvider } from "../components/CartContext";


export default function RootLayout() {
  return (
    <>
     <CartProvider>
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: '#2196f3' },
          headerTintColor: '#fff',
          headerTitleStyle: { fontWeight: 'bold' },
        }}
      >
        <Stack.Screen name="index" options={{ title: 'Menu' }} />
        <Stack.Screen name="cartview" options={{ title: 'Cart' }} />
      </Stack>
    </CartProvider>
    <StatusBar style="dark" />
    </>
  );
}
