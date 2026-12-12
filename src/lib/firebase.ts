import Constants, { ExecutionEnvironment } from 'expo-constants';
import { getApp, getApps, initializeApp, type FirebaseOptions } from 'firebase/app';
import { Platform, TurboModuleRegistry } from 'react-native';

// Configuración PÚBLICA de la app de Firebase (se puede ver dentro de cualquier app; la seguridad
// la dan las reglas de Firebase). Nunca uses aquí la clave de la cuenta de servicio.
export const firebaseConfig: FirebaseOptions = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
};

export const GOOGLE_WEB_CLIENT_ID = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID;
export const GOOGLE_IOS_CLIENT_ID = process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID;

export const firebaseConfigured = Boolean(firebaseConfig.apiKey && firebaseConfig.appId && firebaseConfig.projectId);

/** Expo Go no incluye el selector nativo de Google: ahí se usa la cuenta demo (en el APK y en la web, el login real). */
export const isExpoGo = Platform.OS !== 'web' && Constants.executionEnvironment === ExecutionEnvironment.StoreClient;

/** ¿La app instalada trae el módulo nativo de Google? (Expo Go y APKs viejos no lo traen). */
const hasNativeGoogleSignIn = (() => {
  if (Platform.OS === 'web') return true;
  try {
    return TurboModuleRegistry.get('RNGoogleSignin') != null;
  } catch {
    return false;
  }
})();

/** Sin configuración, dentro de Expo Go o sin el módulo nativo, la app funciona en "modo demo" con una cuenta simulada. */
export const firebaseReady = firebaseConfigured && !isExpoGo && hasNativeGoogleSignIn;

export const firebaseApp = () => (getApps().length ? getApp() : initializeApp(firebaseConfig));
