/**
 * MahasiswaApp - Firebase Authentication with MMKV and Firestore Integration
 * @format
 */

import React, { useState, useEffect } from 'react';
import { StatusBar, StyleSheet, useColorScheme, View, Text } from 'react-native';
import {
  SafeAreaProvider,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import { AuthProvider, useAuth } from './src/contexts/AuthContext';
import LoginScreen from './src/screens/LoginScreen';
import RegisterScreen from './src/screens/RegisterScreen';
import MahasiswaListScreen from './src/screens/MahasiswaListScreen';
import { initializeFirebase } from './src/utils/firebaseSetup';

function App() {
  const isDarkMode = useColorScheme() === 'dark';
  return (
    <SafeAreaProvider>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </SafeAreaProvider>
  );
}

function AppContent() {
  const safeAreaInsets = useSafeAreaInsets();
  const { isAuthenticated, isLoading } = useAuth();
  const [isLoginMode, setIsLoginMode] = useState(true);
  const [isInitializing, setIsInitializing] = useState(true);

  useEffect(() => {
    const setupFirebase = async () => {
      try {
        await initializeFirebase();
      } catch (error) {
        console.error("Firebase error:", error);
      } finally {
        setIsInitializing(false);
      }
    };

    if (isAuthenticated) {
      setupFirebase();
    } else {
      setIsInitializing(false);
    }
  }, [isAuthenticated]);

  const toggleAuthMode = () => {
    setIsLoginMode(!isLoginMode);
  };

  if (isLoading || isInitializing) {
    return (
      <View style={[styles.container, styles.centered]}>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>
            {isInitializing ? 'Setting up Firebase...' : 'Loading...'}
          </Text>
        </View>
      </View>
    );
  }

  if (!isAuthenticated) {
    return (
      <View style={[styles.container, { paddingTop: safeAreaInsets.top }]}>
        {isLoginMode ? (
          <LoginScreen onToggleMode={toggleAuthMode} />
        ) : (
          <RegisterScreen onToggleMode={toggleAuthMode} />
        )}
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: safeAreaInsets.top }]}>
      <MahasiswaListScreen />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  centered: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingContainer: {
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 18,
    color: '#6c757d',
  },
});

export default App;
