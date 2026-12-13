import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';
import { C } from '../lib/theme';

/** Pin fijo al centro del mapa: el vendedor mueve el mapa hasta que la punta quede sobre su tienda. */
export function CenterPin({ hint }: { hint?: string }) {
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {!!hint && <View style={st.hint}><Text style={st.hintText}>{hint}</Text></View>}
      <View style={st.center}>
        <Ionicons name="location" size={42} color={C.deal} />
        <View style={st.dot} />
      </View>
    </View>
  );
}

const st = StyleSheet.create({
  center: { position: 'absolute', left: '50%', top: '50%', marginLeft: -21, marginTop: -42, alignItems: 'center' },
  dot: { width: 8, height: 4, borderRadius: 4, backgroundColor: 'rgba(0,0,0,0.3)', marginTop: -3 },
  hint: { position: 'absolute', top: 10, alignSelf: 'center', backgroundColor: 'rgba(31,51,8,0.88)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 99 },
  hintText: { color: '#fff', fontSize: 12, fontWeight: '700' },
});
