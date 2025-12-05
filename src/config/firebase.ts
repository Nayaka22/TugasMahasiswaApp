// Firebase configuration for web/testing
const firebaseConfig = {
  apiKey: "AIzaSyBlyHDst17TG-TKvhxAlB6ZIBtpF7djs6U",
  authDomain: "tugaspbp-7acbb.firebaseapp.com",
  projectId: "tugaspbp-7acbb",
  storageBucket: "tugaspbp-7acbb.firebasestorage.app",
  messagingSenderId: "413296814718",
  appId: "1:413296814718:android:5c9b66b1470d7b7ef4462f"
};

// Initialize Firebase
// Note: @react-native-firebase automatically loads configuration from google-services.json
// This config is mainly for web/debugging purposes
export const config = firebaseConfig;

// Export Firebase modules
import '@react-native-firebase/app';
import auth from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';

export { auth, firestore };
