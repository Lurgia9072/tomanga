import { Ionicons } from '@expo/vector-icons';
import { Redirect } from 'expo-router';
import { Tabs } from 'expo-router/js-tabs';
import type { ColorValue } from 'react-native';
import { useStore } from '../../lib/store';
import { C } from '../../lib/theme';

type Icon = keyof typeof Ionicons.glyphMap;
const icon = (on: Icon, off: Icon) =>
  function TabIcon({ focused, color }: { focused: boolean; color: ColorValue }) {
    return <Ionicons name={focused ? on : off} size={24} color={color as string} />;
  };

/**
 * Modo Emprendedor: una app dentro de la app, con su propia barra (oscura, para que el
 * vendedor sepa siempre en qué modo está). Se entra y se sale desde el perfil.
 */
export default function SellerLayout() {
  const { s } = useStore();
  if (s.hydrated && (!s.seller || s.mode !== 'seller')) return <Redirect href="/" />;
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: C.brand,
        tabBarInactiveTintColor: '#9DB08A',
        tabBarLabelStyle: { fontSize: 11, fontWeight: '700' },
        tabBarStyle: { backgroundColor: C.brandInk, borderTopColor: C.brandInk },
        tabBarBadgeStyle: { backgroundColor: C.deal, fontSize: 10 },
      }}
    >
      <Tabs.Screen name="panel" options={{ title: 'Panel', tabBarIcon: icon('speedometer', 'speedometer-outline') }} />
      <Tabs.Screen name="catalogo" options={{ title: 'Catálogo', tabBarIcon: icon('shirt', 'shirt-outline') }} />
      <Tabs.Screen name="ventas" options={{ title: 'Ventas', tabBarIcon: icon('receipt', 'receipt-outline'), tabBarBadge: 4 }} />
      <Tabs.Screen name="negocio" options={{ title: 'Mi negocio', tabBarIcon: icon('briefcase', 'briefcase-outline') }} />
    </Tabs>
  );
}
