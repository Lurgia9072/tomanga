import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Platform, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StoreProvider } from '../lib/store';
import { C } from '../lib/theme';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <StoreProvider>
        <StatusBar style="dark" />
        {/* En web se limita el ancho para ver la app como en un celular. */}
        <View style={{ flex: 1, backgroundColor: Platform.OS === 'web' ? '#DDE3D0' : C.bg }}>
          <View style={{ flex: 1, width: '100%', maxWidth: Platform.OS === 'web' ? 520 : undefined, alignSelf: 'center', backgroundColor: C.bg }}>
            <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: C.bg } }}>
              <Stack.Screen name="(tabs)" />
              <Stack.Screen name="search" options={{ animation: 'fade' }} />
              <Stack.Screen name="checkout" options={{ presentation: 'card' }} />
            </Stack>
          </View>
        </View>
      </StoreProvider>
    </SafeAreaProvider>
  );
}
