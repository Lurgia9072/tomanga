import { Ionicons } from '@expo/vector-icons';
import type { ColorValue } from 'react-native';
import { Redirect } from 'expo-router';
import { Tabs } from 'expo-router/js-tabs';
import { useStore } from '../../lib/store';
import { C } from '../../lib/theme';

type Icon = keyof typeof Ionicons.glyphMap;
function TabIcon({ on, off, focused, color }: { on: Icon; off: Icon; focused: boolean; color: ColorValue }) {
  return <Ionicons name={focused ? on : off} size={24} color={color as string} />;
}
const icon = (on: Icon, off: Icon) =>
  function Icon(p: { focused: boolean; color: ColorValue }) {
    return <TabIcon on={on} off={off} {...p} />;
  };

export default function TabsLayout() {
  const { s } = useStore();
  const count = s.cart.reduce((n, l) => n + l.qty, 0);
  // En modo Emprendedor se usa la navegación del vendedor.
  if (s.hydrated && s.mode === 'seller' && s.seller) return <Redirect href="/panel" />;
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: C.brandDeep,
        tabBarInactiveTintColor: '#8A8A8A',
        tabBarLabelStyle: { fontSize: 11, fontWeight: '700' },
        tabBarStyle: { borderTopColor: C.border, backgroundColor: C.white },
        tabBarBadgeStyle: { backgroundColor: C.price, fontSize: 10 },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Inicio', tabBarIcon: icon('home', 'home-outline') }} />
      <Tabs.Screen name="categories" options={{ title: 'Categorías', tabBarIcon: icon('grid', 'grid-outline') }} />
      <Tabs.Screen name="markets" options={{ title: 'Mercados', tabBarIcon: icon('storefront', 'storefront-outline') }} />
      <Tabs.Screen
        name="cart"
        options={{ title: 'Carrito', tabBarIcon: icon('cart', 'cart-outline'), tabBarBadge: count > 0 ? (count > 99 ? '99+' : count) : undefined }}
      />
      <Tabs.Screen
        name="account"
        options={{ title: 'Tú', tabBarIcon: icon('person', 'person-outline') }}
      />
    </Tabs>
  );
}
