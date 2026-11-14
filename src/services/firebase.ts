import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { initializeFirestore, getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

export const firebaseConfig = {
  apiKey: "AIzaSyC-3yR-4CoQ1cQJmWb71ZKrrizxW_a_-V8",
  authDomain: "wefinancegroup-2d001.firebaseapp.com",
  projectId: "wefinancegroup-2d001",
  storageBucket: "wefinancegroup-2d001.firebasestorage.app",
  messagingSenderId: "1002346445735",
  appId: "1:1002346445735:web:8e3e93897f490bdbebd482"
};

// Initialize Firebase
const isNewApp = getApps().length === 0;
const app = isNewApp ? initializeApp(firebaseConfig) : getApp();
export const auth = getAuth(app);
export const db = isNewApp
  ? initializeFirestore(app, { ignoreUndefinedProperties: true })
  : getFirestore(app);
export const storage = getStorage(app);
export const googleProvider = new GoogleAuthProvider();

export default app;
