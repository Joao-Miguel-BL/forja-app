import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged
} from 'firebase/auth';
import {
  initializeFirestore,
  getFirestore,
  persistentLocalCache,
  persistentMultipleTabManager
} from 'firebase/firestore';

// ============================================================================
// CONFIGURAÇÃO DO FIREBASE (Produção)
// ============================================================================
const firebaseConfig = {
  apiKey: "AIzaSyCM2yslpJiigtpqt4e6nUFydwgnVngr4XQ",
  authDomain: "forja-app-3e8bd.firebaseapp.com",
  projectId: "forja-app-3e8bd",
  storageBucket: "forja-app-3e8bd.firebasestorage.app",
  messagingSenderId: "348414488652",
  appId: "1:348414488652:web:c67018410acdb404bf04e9"
};

export const appId = "forja-prod";

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);

let db;
try {
  db = initializeFirestore(app, {
    localCache: persistentLocalCache({
      tabManager: persistentMultipleTabManager()
    })
  });
} catch {
  db = getFirestore(app);
}

export { db, GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged };
