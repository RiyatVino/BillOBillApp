import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  ImageBackground,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { validateLogin } from '../services/NewSheet';

export default function LoginView() {
  const router = useRouter();
  const [userId, setUserId] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  // If already logged in, revalidate and redirect
  useEffect(() => {
    (async () => {
      const isLoggedIn = await AsyncStorage.getItem('isLoggedIn');
      const savedUserId = await AsyncStorage.getItem('userId');
      const savedPassword = await AsyncStorage.getItem('password');

      if (isLoggedIn === 'true' && savedUserId && savedPassword) {
        const stillValid = await validateLogin(savedUserId, savedPassword);

        if (stillValid) {
          router.replace('/dashboard');
        } else {
          await AsyncStorage.multiRemove([
            'isLoggedIn',
            'userId',
            'password',
            'userRole',
          ]);
        }
      }
    })();
  }, []);

  const handleLogin = async () => {
    if (!userId || !password) {
      Alert.alert('Error', 'Please enter both User ID and Password');
      return;
    }

    setLoading(true);
    const valid = await validateLogin(userId, password);

    if (valid) {
      await AsyncStorage.setItem('isLoggedIn', 'true');
      await AsyncStorage.setItem('userRole', 'user');
      await AsyncStorage.setItem('userId', userId);
      await AsyncStorage.setItem('password', password);
      router.replace('/dashboard');
    } else {
      Alert.alert('Login Failed', 'Invalid credentials');
    }
    setLoading(false);
  };

  return (
    <ImageBackground
      source={require('../assets/images/bg.jpg')}
      style={styles.background}
      resizeMode="cover"
    >
      <View style={styles.overlay}>
        <View style={styles.logoContainer}>
          <Image source={require('../assets/images/logo.png')} style={styles.logo} />
        </View>

        <View style={styles.loginBox}>
          <Text style={styles.title}>Login</Text>

          <TextInput
            placeholder="User ID"
            placeholderTextColor="#ccc"
            value={userId}
            onChangeText={setUserId}
            style={styles.input}
          />
          <TextInput
            placeholder="Password"
            placeholderTextColor="#ccc"
            secureTextEntry
            value={password}
            onChangeText={setPassword}
            style={styles.input}
          />

          <TouchableOpacity style={styles.button} onPress={handleLogin} disabled={loading}>
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>Login</Text>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  background: { flex: 1, width: '100%', height: '100%' },
  overlay: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  logoContainer: { alignItems: 'center', marginBottom: 40 },
  logo: { width: 120, height: 120, resizeMode: 'contain' },
  loginBox: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 12,
    padding: 24,
  },
  title: {
    fontSize: 24,
    marginBottom: 24,
    textAlign: 'center',
    fontWeight: 'bold',
    color: '#fff',
  },
  input: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    color: '#fff',
    marginBottom: 16,
    padding: 12,
    borderRadius: 8,
    fontSize: 16,
    borderColor: '#ccc',
    borderWidth: 1,
  },
  button: {
    backgroundColor: '#2196f3',
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 8,
  },
  buttonText: { color: '#fff', fontWeight: '600', fontSize: 16 },
});
