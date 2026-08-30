import { initializeApp } from 'firebase/app';
import { initializeAuth, type Persistence } from 'firebase/auth';
import * as firebaseAuth from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import ReactNativeAsyncStorage from '@react-native-async-storage/async-storage';

// Replace these values with your Firebase project config from console.firebase.google.com
const firebaseConfig = {
  apiKey: "AIzaSyBhS_yEJZbEMHDMGoSiZnyBXOF4V3fj5Rw",
  authDomain: "capsapp-bdaaa.firebaseapp.com",
  projectId: "capsapp-bdaaa",
  storageBucket: "capsapp-bdaaa.firebasestorage.app",
  messagingSenderId: "420559417486",
  appId: "1:420559417486:web:625f3533999bedf30cd9df",
  measurementId: "G-S5GQSLD338"
};

const app = initializeApp(firebaseConfig);

// `getReactNativePersistence` is only declared in @firebase/auth's react-native
// build, which Metro resolves via the package's "react-native" field. tsc
// resolves the browser types instead, which don't declare it, so it's read off
// the namespace here — the export is present at runtime in the RN bundle.
const getReactNativePersistence = (firebaseAuth as unknown as {
  getReactNativePersistence: (storage: unknown) => Persistence;
}).getReactNativePersistence;

export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(ReactNativeAsyncStorage),
});
export const db = getFirestore(app);
export const storage = getStorage(app);
