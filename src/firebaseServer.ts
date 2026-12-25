import { initializeApp, getApps, getApp, cert } from 'firebase-admin/app';
import { getDatabase } from 'firebase-admin/database';

let firebaseDb: any = null;

/**
 * Initializes the Firebase Realtime Database with the Admin SDK.
 * Requires FIREBASE_SERVICE_ACCOUNT with the service-account JSON
 * (raw JSON or base64-encoded JSON). Admin access bypasses RTDB
 * security rules, so the rules can deny all public read/write.
 */
export function getFirebaseDb() {
  if (firebaseDb) return firebaseDb;

  const databaseURL =
    process.env.FIREBASE_DATABASE_URL ||
    'https://base-de-contatos-e834a-default-rtdb.firebaseio.com';

  const raw = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (!raw) {
    console.error(
      '[FIREBASE] FIREBASE_SERVICE_ACCOUNT não definida; persistência desativada.'
    );
    return null;
  }

  try {
    const json = raw.trim().startsWith('{')
      ? raw
      : Buffer.from(raw, 'base64').toString('utf8');
    const serviceAccount = JSON.parse(json);
    const app =
      getApps().length === 0
        ? initializeApp({ credential: cert(serviceAccount), databaseURL })
        : getApp();
    firebaseDb = getDatabase(app);
    return firebaseDb;
  } catch (error) {
    console.error('Erro ao inicializar Firebase Realtime Database:', error);
    return null;
  }
}

export async function getDbValue<T>(path: string): Promise<T | null> {
  const db = getFirebaseDb();
  if (!db) return null;
  try {
    const snapshot = await db.ref(path).once('value');
    return snapshot.exists() ? (snapshot.val() as T) : null;
  } catch (error) {
    console.error(`[FIREBASE] Erro ao ler ${path}:`, error);
    return null;
  }
}

export async function setDbValue<T>(path: string, value: T): Promise<boolean> {
  const db = getFirebaseDb();
  if (!db) return false;
  try {
    await db.ref(path).set(value);
    return true;
  } catch (error) {
    console.error(`[FIREBASE] Erro ao salvar ${path}:`, error);
    return false;
  }
}
