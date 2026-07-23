import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, setPersistence, browserLocalPersistence } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// Firebase Config from firebase-applet-config.json values
const firebaseConfig = {
  apiKey: "AIzaSyBKI57N9cMmHg_Zq2tsfFAE6IKLph5B5K0",
  authDomain: "feedback-6a95d.firebaseapp.com",
  projectId: "feedback-6a95d",
  storageBucket: "feedback-6a95d.firebasestorage.app",
  messagingSenderId: "665510815829",
  appId: "1:665510815829:web:bb0987cf997a3ca9760cdc",
  // Specify the Firestore Database ID explicitly
  databaseId: "ai-studio-bustudentanalyti-115c970b-4c93-4189-ba32-9a7e108da2fd"
};

// Initialize Firebase
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

// Initialize Services
export const auth = getAuth(app);
// Pass the database ID to getFirestore if it is defined and not default
export const db = getFirestore(app, firebaseConfig.databaseId);

// Google Auth Provider
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: 'select_account'
});

// Set local persistence
setPersistence(auth, browserLocalPersistence).catch((err) => {
  console.error("Error setting persistence:", err);
});
