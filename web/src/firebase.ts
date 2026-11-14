import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';

export const firebaseConfig = {
  apiKey: "AIzaSyC-3yR-4CoQ1cQJmWb71ZKrrizxW_a_-V8",
  authDomain: "wefinancegroup-2d001.firebaseapp.com",
  projectId: "wefinancegroup-2d001",
  storageBucket: "wefinancegroup-2d001.firebasestorage.app",
  messagingSenderId: "1002346445735",
  appId: "1:1002346445735:web:8e3e93897f490bdbebd482"
};

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
export const db = getFirestore(app);
export const auth = getAuth(app);
export default app;
