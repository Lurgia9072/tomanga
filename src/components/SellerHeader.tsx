import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { C, R } from '../lib/theme';
import type { IconName } from './ui';

/** Cabecera del modo Emprendedor (verde oscuro, distinta a la del comprador). */
export function SellerHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: { icon: IconName; label: string; onPress: () => void } }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[st.root, { paddingTop: insets.top + 12 }]}>
      <View style={{ flex: 1 }}>
        <Text style={st.kicker}>MODO EMPRENDEDOR</Text>
        <Text style={st.title}>{title}</Text>
        {subtitle && <Text style={st.sub}>{subtitle}</Text>}
      </View>
      {action && (
        <Pressable style={st.btn} onPress={action.onPress}>
          <Ionicons name={action.icon} size={16} color={C.brandInk} />
          <Text style={st.btnText}>{action.label}</Text>
        </Pressable>
      )}
    </View>
  );
}

const st = StyleSheet.create({
  root: { backgroundColor: C.brandInk, paddingHorizontal: 16, paddingBottom: 14, flexDirection: 'row', alignItems: 'flex-end', gap: 10 },
  kicker: { color: C.brand, fontSize: 10.5, fontWeight: '900', letterSpacing: 0.8 },
  title: { color: C.white, fontSize: 22, fontWeight: '900', marginTop: 2 },
  sub: { color: '#C9D6B5', fontSize: 12.5, marginTop: 2 },
  btn: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: C.brand, borderRadius: R.pill, paddingHorizontal: 14, paddingVertical: 8 },
  btnText: { fontWeight: '900', color: C.brandInk, fontSize: 13 },
});
