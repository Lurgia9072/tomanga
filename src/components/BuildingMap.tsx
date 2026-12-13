import { StyleSheet, Text, View } from 'react-native';
import { C } from '../lib/theme';

/** Niveles típicos de una galería comercial (Gamarra, Mesa Redonda, etc.), de arriba hacia abajo. */
export const LEVELS = ['Piso 7', 'Piso 6', 'Piso 5', 'Piso 4', 'Piso 3', 'Piso 2', 'Piso 1', 'Sótano 1', 'Sótano 2'];

/** Mini mapa del edificio: resalta el piso o sótano de la tienda. La línea gruesa es el nivel de la calle. */
export function BuildingMap({ level, width = 112 }: { level: string; width?: number }) {
  return (
    <View style={[st.building, { width }]} accessibilityLabel={`La tienda está en ${level}`}>
      {LEVELS.map((l) => {
        const on = l === level;
        return (
          <View key={l} style={[st.floor, l.startsWith('Sótano') && st.under, l === 'Sótano 1' && st.street, on && st.on]}>
            <Text style={[st.text, on && { color: C.white, fontWeight: '900' }]}>{l}</Text>
            {on && <Text style={{ fontSize: 11 }}>📍</Text>}
          </View>
        );
      })}
    </View>
  );
}

const st = StyleSheet.create({
  building: { borderWidth: 2, borderColor: C.text, borderRadius: 6, overflow: 'hidden', alignSelf: 'flex-start' },
  floor: { height: 22, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 6, borderBottomWidth: 1, borderBottomColor: C.border, backgroundColor: C.white },
  under: { backgroundColor: '#EEEDE6' },
  street: { borderTopWidth: 3, borderTopColor: C.brandDeep },
  on: { backgroundColor: C.deal },
  text: { fontSize: 10.5, color: C.sub },
});
