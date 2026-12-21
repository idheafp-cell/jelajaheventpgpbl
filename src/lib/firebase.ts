import { getApp, getApps, initializeApp } from 'firebase/app';
import { getAuth, initializeAuth, type Auth, type Persistence } from 'firebase/auth';
import { getDatabase } from 'firebase/database';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

// getReactNativePersistence hanya ada di build React Native firebase/auth,
// tidak tercantum di tipe publik, jadi diambil lewat require dengan tipe manual.
const { getReactNativePersistence } = require('firebase/auth') as {
  getReactNativePersistence: (storage: typeof AsyncStorage) => Persistence;
};

const firebaseConfig = {
  apiKey: 'AIzaSyASOHqQBbGbo6rE7Kru2JeHRWDpJnjjIWk',
  authDomain: 'pgpbl2026-ca12c.firebaseapp.com',
  databaseURL: 'https://pgpbl2026-ca12c-default-rtdb.firebaseio.com',
  projectId: 'pgpbl2026-ca12c',
  storageBucket: 'pgpbl2026-ca12c.firebasestorage.app',
  messagingSenderId: '952375362848',
  appId: '1:952375362848:web:1aaca8ea8985727a1a0345',
};

// Satu inisialisasi Firebase untuk seluruh aplikasi.
export const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
export const db = getDatabase(app);

function createAuth(): Auth {
  if (Platform.OS === 'web') {
    return getAuth(app);
  }
  try {
    // Simpan sesi login di perangkat supaya tidak logout setiap aplikasi dibuka ulang.
    return initializeAuth(app, {
      persistence: getReactNativePersistence(AsyncStorage),
    });
  } catch {
    // Dipanggil ulang (mis. Fast Refresh): auth sudah ada.
    return getAuth(app);
  }
}

export const auth = createAuth();
