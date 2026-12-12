import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { firebaseReady } from './firebase';

export interface AppUser {
  uid: string;
  name: string;
  email: string;
  photo: string | null;
  /** true cuando Firebase no está configurado y se usa una cuenta simulada. */
  demo: boolean;
}

type Status = 'loading' | 'signedOut' | 'signedIn';

interface AuthCtx {
  status: Status;
  user: AppUser | null;
  /** El cliente tocó "Explorar sin cuenta": puede mirar, pero se le pide cuenta al pagar o vender. */
  guest: boolean;
  signInWithGoogle: () => Promise<{ user: AppUser; isNew: boolean } | null>;
  continueAsGuest: () => void;
  signOut: () => Promise<void>;
}

const Ctx = createContext<AuthCtx | null>(null);
const GUEST_KEY = 'tomanga-guest';
const DEMO_KEY = 'tomanga-demo-user';

const DEMO_USER: AppUser = { uid: 'demo-user', name: 'María Quispe', email: 'maria.quispe@gmail.com', photo: null, demo: true };

// Se carga bajo demanda: así la app sigue abriendo en Expo Go (sin módulos nativos) en modo demo.
const loadFirebaseAuth = () => import('./firebaseAuth');

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = useState<Status>('loading');
  const [user, setUser] = useState<AppUser | null>(null);
  const [guest, setGuest] = useState(false);

  useEffect(() => {
    let unsub: (() => void) | undefined;
    let alive = true;
    (async () => {
      const g = await AsyncStorage.getItem(GUEST_KEY).catch(() => null);
      if (alive) setGuest(g === '1');
      if (!firebaseReady) {
        const raw = await AsyncStorage.getItem(DEMO_KEY).catch(() => null);
        if (!alive) return;
        setUser(raw ? JSON.parse(raw) : null);
        setStatus(raw ? 'signedIn' : 'signedOut');
        return;
      }
      const [{ getFirebaseAuth }, { onAuthStateChanged }] = await Promise.all([loadFirebaseAuth(), import('firebase/auth')]);
      if (!alive) return;
      unsub = onAuthStateChanged(getFirebaseAuth(), (u) => {
        setUser(u ? { uid: u.uid, name: u.displayName ?? u.email?.split('@')[0] ?? 'Cliente', email: u.email ?? '', photo: u.photoURL, demo: false } : null);
        setStatus(u ? 'signedIn' : 'signedOut');
      });
    })().catch(() => setStatus('signedOut'));
    return () => {
      alive = false;
      unsub?.();
    };
  }, []);

  const signInWithGoogle = useCallback(async () => {
    if (!firebaseReady) {
      // Modo demo: simula el selector de cuentas de Google.
      await new Promise((r) => setTimeout(r, 900));
      await AsyncStorage.setItem(DEMO_KEY, JSON.stringify(DEMO_USER));
      setUser(DEMO_USER);
      setStatus('signedIn');
      return { user: DEMO_USER, isNew: true };
    }
    const { signInWithGoogle: google } = await loadFirebaseAuth();
    const u = await google();
    if (!u) return null;
    const appUser: AppUser = { uid: u.uid, name: u.displayName ?? 'Cliente', email: u.email ?? '', photo: u.photoURL, demo: false };
    const isNew = u.metadata.creationTime === u.metadata.lastSignInTime;
    return { user: appUser, isNew };
  }, []);

  const continueAsGuest = useCallback(() => {
    setGuest(true);
    AsyncStorage.setItem(GUEST_KEY, '1').catch(() => {});
  }, []);

  const signOut = useCallback(async () => {
    if (firebaseReady) {
      const { signOutGoogle } = await loadFirebaseAuth();
      await signOutGoogle();
    } else {
      await AsyncStorage.removeItem(DEMO_KEY);
      setUser(null);
      setStatus('signedOut');
    }
    setGuest(false);
    await AsyncStorage.removeItem(GUEST_KEY).catch(() => {});
  }, []);

  const value = useMemo(() => ({ status, user, guest, signInWithGoogle, continueAsGuest, signOut }), [status, user, guest, signInWithGoogle, continueAsGuest, signOut]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAuth() {
  const c = useContext(Ctx);
  if (!c) throw new Error('useAuth fuera de AuthProvider');
  return c;
}
