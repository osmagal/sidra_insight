import { initializeApp, getApps, getApp } from 'firebase/app';
import { getDatabase, ref, get, set } from 'firebase/database';

let firebaseApp: any = null;
let firebaseDb: any = null;

/**
 * Lazily initializes and returns the Firebase Realtime Database instance.
 * Reads configurations from environment variables securely, with fallbacks.
 */
export function getFirebaseDb() {
  if (firebaseDb) return firebaseDb;

  // Load from environment variables (Server-side)
  const apiKey = process.env.FIREBASE_API_KEY || "AIzaSyA2QUhRiHL4raeMCnL5weF3PZJqIUcnaUU";
  const authDomain = process.env.FIREBASE_AUTH_DOMAIN || "base-de-contatos-e834a.firebaseapp.com";
  const databaseURL = process.env.FIREBASE_DATABASE_URL || "https://base-de-contatos-e834a-default-rtdb.firebaseio.com";
  const projectId = process.env.FIREBASE_PROJECT_ID || "base-de-contatos-e834a";
  const storageBucket = process.env.FIREBASE_STORAGE_BUCKET || "base-de-contatos-e834a.firebasestorage.app";
  const messagingSenderId = process.env.FIREBASE_MESSAGING_SENDER_ID || "758600957177";
  const appId = process.env.FIREBASE_APP_ID || "1:758600957177:web:cd70c67e7083be3df17628";
  const measurementId = process.env.FIREBASE_MEASUREMENT_ID || "G-MFQMZKBNHB";

  const firebaseConfig = {
    apiKey,
    authDomain,
    databaseURL,
    projectId,
    storageBucket,
    messagingSenderId,
    appId,
    measurementId,
  };

  try {
    firebaseApp = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
    firebaseDb = getDatabase(firebaseApp);
    return firebaseDb;
  } catch (error) {
    console.error("Erro ao inicializar Firebase Realtime Database:", error);
    return null;
  }
}

/**
 * Reads a value from the Firebase Realtime Database.
 */
export async function getDbValue<T>(path: string): Promise<T | null> {
  const db = getFirebaseDb();
  if (!db) {
    console.warn(`[FIREBASE] Database não inicializado ao tentar ler: ${path}`);
    return null;
  }
  try {
    const snapshot = await get(ref(db, path));
    if (snapshot.exists()) {
      return snapshot.val() as T;
    }
    return null;
  } catch (error) {
    console.error(`[FIREBASE] Erro ao ler ${path}:`, error);
    return null;
  }
}

/**
 * Writes a value to the Firebase Realtime Database.
 */
export async function setDbValue<T>(path: string, value: T): Promise<boolean> {
  const db = getFirebaseDb();
  if (!db) {
    console.warn(`[FIREBASE] Database não inicializado ao tentar escrever: ${path}`);
    return false;
  }
  try {
    await set(ref(db, path), value);
    return true;
  } catch (error) {
    console.error(`[FIREBASE] Erro ao salvar ${path}:`, error);
    return false;
  }
}
