// Versión web: ventana emergente de Google. (En Android/iOS se usa firebaseAuth.native.ts.)
import { browserLocalPersistence, getAuth, GoogleAuthProvider, setPersistence, signInWithPopup, signOut, type Auth } from 'firebase/auth';
import { firebaseApp } from './firebase';

let auth: Auth | null = null;

export function getFirebaseAuth(): Auth {
  if (!auth) {
    auth = getAuth(firebaseApp());
    setPersistence(auth, browserLocalPersistence).catch(() => {});
  }
  return auth;
}

export async function signInWithGoogle() {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  try {
    const cred = await signInWithPopup(getFirebaseAuth(), provider);
    return cred.user;
  } catch (e) {
    if ((e as { code?: string }).code === 'auth/popup-closed-by-user') return null;
    throw e;
  }
}

export async function signOutGoogle() {
  await signOut(getFirebaseAuth());
}
