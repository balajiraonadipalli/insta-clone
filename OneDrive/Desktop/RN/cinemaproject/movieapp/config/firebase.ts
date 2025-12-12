import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import { initializeAuth, getReactNativePersistence, getAuth } from 'firebase/auth';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Your Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyChI1GEcuZG5ZDsNsUlqCtJf7Nx-egTHVI",
  authDomain: "insta-clone-34ed1.firebaseapp.com",
  projectId: "insta-clone-34ed1",
  storageBucket: "insta-clone-34ed1.firebasestorage.app",
  messagingSenderId: "939377339926",
  appId: "1:939377339926:web:d1e3d6564c6106b9ee0f37",
  measurementId: "G-5LMXCMWD6C"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase services
export const db = getFirestore(app);
export const storage = getStorage(app);

// Initialize Auth with AsyncStorage persistence
// Note: Make sure Authentication is enabled in Firebase Console
import { Auth } from 'firebase/auth';

let auth: Auth;
try {
  auth = initializeAuth(app, {
    persistence: getReactNativePersistence(AsyncStorage)
  });
} catch (error: any) {
  // If auth is already initialized, get the existing instance
  if (error.code === 'auth/already-initialized') {
    auth = getAuth(app);
  } else {
    console.error('Error initializing Firebase Auth:', error);
    throw error;
  }
}

export { auth };

export default app;

