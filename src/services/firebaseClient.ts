import { initializeApp, type FirebaseApp } from 'firebase/app';
import {
  getAuth,
  getRedirectResult,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  type Auth,
  type User,
} from 'firebase/auth';
import {
  doc,
  getDocFromServer,
  getFirestore,
  type Firestore,
} from 'firebase/firestore';
import appletConfig from '../../firebase-applet-config.json';

const env = typeof import.meta !== 'undefined' ? import.meta.env : undefined;

const envConfig = {
  apiKey: env?.VITE_FIREBASE_API_KEY?.trim() ?? '',
  authDomain: env?.VITE_FIREBASE_AUTH_DOMAIN?.trim() ?? '',
  projectId: env?.VITE_FIREBASE_PROJECT_ID?.trim() ?? '',
  storageBucket: env?.VITE_FIREBASE_STORAGE_BUCKET?.trim() ?? '',
  messagingSenderId: env?.VITE_FIREBASE_MESSAGING_SENDER_ID?.trim() ?? '',
  appId: env?.VITE_FIREBASE_APP_ID?.trim() ?? '',
  firestoreDatabaseId: env?.VITE_FIREBASE_DATABASE_ID?.trim() ?? '',
};

const useEnvOverride = Boolean(envConfig.apiKey && envConfig.projectId && envConfig.appId);

const firebaseConfig = useEnvOverride
  ? {
      apiKey: envConfig.apiKey,
      authDomain: envConfig.authDomain,
      projectId: envConfig.projectId,
      storageBucket: envConfig.storageBucket,
      messagingSenderId: envConfig.messagingSenderId,
      appId: envConfig.appId,
    }
  : {
      apiKey: appletConfig.apiKey,
      authDomain: appletConfig.authDomain,
      projectId: appletConfig.projectId,
      storageBucket: appletConfig.storageBucket,
      messagingSenderId: appletConfig.messagingSenderId,
      appId: appletConfig.appId,
    };

const databaseId =
  (useEnvOverride ? envConfig.firestoreDatabaseId : appletConfig.firestoreDatabaseId) ||
  '(default)';

export const firebaseProjectId = firebaseConfig.projectId;

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey &&
    firebaseConfig.projectId &&
    firebaseConfig.appId &&
    firebaseConfig.projectId !== 'remixed-project-id',
);

let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let db: Firestore | null = null;

if (isFirebaseConfigured) {
  try {
    app = initializeApp(firebaseConfig);
    auth = getAuth(app);
    db =
      databaseId && databaseId !== '(default)'
        ? getFirestore(app, databaseId)
        : getFirestore(app);
  } catch (err) {
    console.warn('Firebase initialization failed; falling back to Demo Mode.', err);
    app = null;
    auth = null;
    db = null;
  }
}

export { auth, db };

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null,
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth?.currentUser?.uid,
      email: auth?.currentUser?.email,
      emailVerified: auth?.currentUser?.emailVerified,
      isAnonymous: auth?.currentUser?.isAnonymous,
      tenantId: auth?.currentUser?.tenantId,
      providerInfo:
        auth?.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) ?? [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function testFirestoreConnection(): Promise<boolean> {
  if (!db) return false;
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.toLowerCase().includes('offline')) {
      console.error('Please check your Firebase configuration (Firestore client is offline).');
      return false;
    }
    return true;
  }
}

export function subscribeFirebaseAuth(callback: (user: User | null) => void): () => void {
  if (!auth) {
    callback(null);
    return () => {};
  }
  return onAuthStateChanged(auth, callback);
}

export async function consumeGoogleRedirectResult(): Promise<User | null> {
  if (!auth) return null;
  const result = await getRedirectResult(auth);
  return result?.user ?? null;
}

export async function signInWithGoogleFirebase(): Promise<User | null> {
  if (!auth) {
    throw new Error('Firebase is not configured. Running in Demo Mode.');
  }
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  try {
    const result = await signInWithPopup(auth, provider);
    return result.user;
  } catch (err) {
    const code = (err as { code?: string })?.code ?? '';
    if (code === 'auth/popup-blocked') {
      await signInWithRedirect(auth, provider);
      return null;
    }
    throw err;
  }
}

export async function signOutFirebase(): Promise<void> {
  if (!auth) return;
  await signOut(auth);
}

export function formatFirebaseAuthError(error: unknown): string {
  const message = error instanceof Error ? error.message : String(error);
  if (message.includes('auth/popup-closed-by-user')) {
    return 'Sign-in window was closed before completing.';
  }
  if (message.includes('auth/cancelled-popup-request')) {
    return 'A previous sign-in window is already open. Please complete or close it and try again.';
  }
  if (message.includes('auth/popup-blocked')) {
    return 'Your browser blocked the sign-in popup. Please allow popups or try again.';
  }
  if (message.includes('auth/operation-not-allowed')) {
    return 'Google sign-in is not enabled in the Firebase console.';
  }
  if (message.includes('auth/network-request-failed')) {
    return 'Network error while contacting Google Sign-In. Please check your connection and try again.';
  }
  if (message.includes('auth/unauthorized-domain')) {
    const host = typeof window !== 'undefined' ? window.location.hostname : 'this domain';
    return `Domain "${host}" is not allowlisted yet. Add "${host}" in Firebase Console (${firebaseProjectId}) → Authentication → Settings → Authorized domains.`;
  }
  return message.replace(/^Firebase:\s*/i, '');
}
