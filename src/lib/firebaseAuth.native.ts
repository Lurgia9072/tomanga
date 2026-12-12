import AsyncStorage from '@react-native-async-storage/async-storage';
import { GoogleSignin, isSuccessResponse } from '@react-native-google-signin/google-signin';
// getReactNativePersistence solo existe en la versión React Native de @firebase/auth.
import { getReactNativePersistence } from '@firebase/auth';
import { getAuth, GoogleAuthProvider, initializeAuth, signInWithCredential, signOut, type Auth } from 'firebase/auth';
import { firebaseApp, GOOGLE_IOS_CLIENT_ID, GOOGLE_WEB_CLIENT_ID } from './firebase';

let auth: Auth | null = null;

/** Auth de Firebase con la sesión guardada en el teléfono (no se cierra al reiniciar la app). */
export function getFirebaseAuth(): Auth {
  if (auth) return auth;
  try {
    auth = initializeAuth(firebaseApp(), { persistence: getReactNativePersistence(AsyncStorage) });
  } catch {
    auth = getAuth(firebaseApp()); // ya estaba inicializado (recarga rápida)
  }
  return auth;
}

let configured = false;

/** Abre el selector de cuentas de Google del sistema y entra a Firebase con esa cuenta. */
export async function signInWithGoogle() {
  if (!configured) {
    GoogleSignin.configure({ webClientId: GOOGLE_WEB_CLIENT_ID, iosClientId: GOOGLE_IOS_CLIENT_ID });
    configured = true;
  }
  await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
  const res = await GoogleSignin.signIn();
  if (!isSuccessResponse(res)) return null; // el usuario cerró el selector
  const idToken = res.data.idToken;
  if (!idToken) throw new Error('Google no devolvió un idToken: revisa EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID');
  const cred = await signInWithCredential(getFirebaseAuth(), GoogleAuthProvider.credential(idToken));
  return cred.user;
}

export async function signOutGoogle() {
  await GoogleSignin.signOut().catch(() => {});
  await signOut(getFirebaseAuth());
}
