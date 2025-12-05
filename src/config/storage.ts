// src/config/storage.ts
// Conditional storage implementation for MMKV with fallback for debugging

import { MMKV } from 'react-native-mmkv';

// Storage interface
interface StorageInterface {
  set: (key: string, value: string) => void;
  getString: (key: string) => string | undefined;
  delete: (key: string) => void;
  clearAll: () => void;
  contains: (key: string) => boolean;
}

let storage: StorageInterface;

try {
  // Try to initialize MMKV
  storage = new MMKV({
    id: 'auth-storage',
    encryptionKey: 'secret-key-123',
  });
  
  console.log('✅ MMKV initialized successfully');
} catch (error) {
  console.warn('⚠️ MMKV not available, using fallback storage for debugging');
  console.warn('Error:', error);
  
  // Fallback storage for remote debugging
  const fallbackStorage: { [key: string]: string } = {};
  
  storage = {
    set: (key: string, value: string) => {
      console.log(`🔧 [Fallback] SET ${key}:`, value);
      fallbackStorage[key] = value;
    },
    getString: (key: string) => {
      const value = fallbackStorage[key];
      console.log(`🔧 [Fallback] GET ${key}:`, value);
      return value;
    },
    delete: (key: string) => {
      console.log(`🔧 [Fallback] DELETE ${key}`);
      delete fallbackStorage[key];
    },
    clearAll: () => {
      console.log('🔧 [Fallback] CLEAR ALL');
      Object.keys(fallbackStorage).forEach(key => delete fallbackStorage[key]);
    },
    contains: (key: string) => {
      const exists = key in fallbackStorage;
      console.log(`🔧 [Fallback] CONTAINS ${key}:`, exists);
      return exists;
    },
  };
}

// Export storage instance
export default storage;

// Export type for use in services
export type { StorageInterface };
