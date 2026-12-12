import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useState } from 'react';
import { Platform, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AnimatedSplash } from '../components/AnimatedSplash';
import { ModeSwitchOverlay } from '../components/ModeSwitchOverlay';
import { AuthProvider, useAuth } from '../lib/auth';
import { NotificationsManager } from '../lib/notifications';
import { StoreProvider, useStore } from '../lib/store';
import { C } from '../lib/theme';

// El splash nativo (fondo #B9D175) queda visible hasta que la intro animada toma el control.
SplashScreen.preventAutoHideAsync().catch(() => {});

function AppStack() {
  const { status, user, guest } = useAuth();
  const { s } = useStore();
  const [splash, setSplash] = useState(true);
  const hideSplash = useCallback(() => setSplash(false), []);
  useEffect(() => { SplashScreen.hideAsync().catch(() => {}); }, []);

  // Al abrir la app sin sesión, lo primero es el login (como Temu). "Explorar sin cuenta" lo salta.
  const needsLogin = status === 'signedOut' && !user && !guest;

  return (
    <>
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: C.bg } }}>
        <Stack.Protected guard={!needsLogin}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="(seller)" options={{ animation: 'fade' }} />
          <Stack.Screen name="product/[id]" />
          <Stack.Screen name="store/[id]" />
          <Stack.Screen name="order/[id]" />
          <Stack.Screen name="orders" />
          <Stack.Screen name="favorites" />
          <Stack.Screen name="notifications" />
          <Stack.Screen name="location" options={{ animation: 'slide_from_bottom' }} />
          <Stack.Screen name="notification-settings" />
          <Stack.Screen name="search" options={{ animation: 'fade' }} />
          <Stack.Screen name="checkout" />
          <Stack.Screen name="seller/onboarding" />
          <Stack.Screen name="seller/new-product" />
        </Stack.Protected>
        <Stack.Screen name="login" options={{ animation: needsLogin ? 'fade' : 'slide_from_bottom', presentation: needsLogin ? 'card' : 'modal' }} />
      </Stack>
      <ModeSwitchOverlay mode={s.mode} hydrated={s.hydrated} />
      <NotificationsManager />
      {splash && <AnimatedSplash ready={status !== 'loading' && s.hydrated} onDone={hideSplash} />}
    </>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <StoreProvider>
          <StatusBar style="dark" />
          {/* En web se limita el ancho para ver la app como en un celular. */}
          <View style={{ flex: 1, backgroundColor: Platform.OS === 'web' ? '#DDE3D0' : C.bg }}>
            <View style={{ flex: 1, width: '100%', maxWidth: Platform.OS === 'web' ? 520 : undefined, alignSelf: 'center', backgroundColor: C.bg }}>
              <AppStack />
            </View>
          </View>
        </StoreProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
