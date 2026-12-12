import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import { SEARCH_TRENDS } from '../data/catalog';
import { C, R } from '../lib/theme';

/**
 * Buscador siempre visible (como en Temu): tocar el texto abre la búsqueda,
 * tocar la cámara abre la búsqueda por foto. Las sugerencias van rotando.
 */
export function SearchBar({ compact, style }: { compact?: boolean; style?: ViewStyle }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((x) => (x + 1) % SEARCH_TRENDS.length), 3500);
    return () => clearInterval(t);
  }, []);
  const h = compact ? 38 : 44;

  return (
    <View style={[st.bar, { height: h }, style]}>
      <Pressable style={st.text} onPress={() => router.push('/search')} accessibilityRole="search" accessibilityLabel="Buscar productos">
        <Ionicons name="search" size={compact ? 16 : 18} color={C.sub} />
        <Text style={[st.placeholder, compact && { fontSize: 13 }]} numberOfLines={1}>{SEARCH_TRENDS[i]}</Text>
      </Pressable>
      <Pressable
        style={[st.camera, { height: h - 10 }]}
        onPress={() => router.push('/search?foto=1')}
        hitSlop={6}
        accessibilityLabel="Buscar con una foto"
      >
        <Ionicons name="camera-outline" size={compact ? 16 : 18} color={C.white} />
      </Pressable>
    </View>
  );
}

const st = StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'center', backgroundColor: C.white, borderRadius: R.pill, paddingRight: 4, borderWidth: 2, borderColor: C.brandDeep },
  text: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8, paddingLeft: 12, alignSelf: 'stretch' },
  placeholder: { flex: 1, color: C.mute, fontSize: 14 },
  camera: { backgroundColor: C.brandDeep, width: 44, borderRadius: R.pill, alignItems: 'center', justifyContent: 'center' },
});
