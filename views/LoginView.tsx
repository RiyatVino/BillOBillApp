import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Alert, Button, Image, StyleSheet, TextInput, View } from 'react-native';
import { validateLogin } from '../services/sheets';

export default function LoginView() {
  const [userId, setUserId] = useState('');
  const [password, setPassword] = useState('');
  const router = useRouter();

  const handleLogin = async () => {
    // TODO: Fetch user/password from Google Sheets
    const valid = await validateLogin(userId, password);
    if (userId && password) {
      router.replace('/dashboard');
    } else {
      Alert.alert('Login failed', 'Please check credentials');
    }
  };

  return (
    <View style={styles.container}>
      <Image source={require('../assets/images/logo.png')} style={styles.logo} />
      <TextInput placeholder="User ID" value={userId} onChangeText={setUserId} style={styles.input} />
      <TextInput placeholder="Password" value={password} onChangeText={setPassword} secureTextEntry style={styles.input} />
      <Button title="Login" onPress={handleLogin} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', padding: 24 },
  input: { height: 50, borderWidth: 1, marginBottom: 16, paddingHorizontal: 12, borderRadius: 8 },
  logo: { width: 100, height: 100, alignSelf: 'center', marginBottom: 20 },
});
