import { Ionicons } from '@expo/vector-icons';
import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Platform, StyleSheet, Text, View } from 'react-native';
import type { Mode } from '../lib/store';
import { C } from '../lib/theme';
import { LogoMark } from './Logo';

const native = Platform.OS !== 'web';

/** Transición de pantalla completa al cambiar entre modo Comprador y modo Emprendedor. */
export function ModeSwitchOverlay({ mode, hydrated }: { mode: Mode; hydrated: boolean }) {
  const [shown, setShown] = useState<Mode | null>(null);
  const prev = useRef<Mode | null>(null);
  const v = useState(() => new Animated.Value(0))[0];
  const spin = useState(() => new Animated.Value(0))[0];

  useEffect(() => {
    if (!hydrated) return;
    if (prev.current === null) { prev.current = mode; return; } // primera carga: sin animación
    if (prev.current === mode) return;
    prev.current = mode;
    setShown(mode);
    v.setValue(0);
    spin.setValue(0);
    Animated.parallel([
      Animated.sequence([
        Animated.timing(v, { toValue: 1, duration: 260, easing: Easing.out(Easing.cubic), useNativeDriver: native }),
        Animated.delay(650),
        Animated.timing(v, { toValue: 2, duration: 300, easing: Easing.in(Easing.cubic), useNativeDriver: native }),
      ]),
      Animated.timing(spin, { toValue: 1, duration: 700, easing: Easing.out(Easing.back(1.6)), useNativeDriver: native }),
    ]).start(() => setShown(null));
  }, [mode, hydrated, v, spin]);

  if (!shown) return null;
  const seller = shown === 'seller';
  return (
    <Animated.View
      pointerEvents="auto"
      style={[StyleSheet.absoluteFill, st.root, { backgroundColor: seller ? C.brandInk : C.brand, opacity: v.interpolate({ inputRange: [0, 1, 2], outputRange: [0, 1, 0] }) }]}
    >
      <Animated.View style={{ transform: [{ rotateY: spin.interpolate({ inputRange: [0, 1], outputRange: ['180deg', '0deg'] }) }, { scale: spin.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] }) }] }}>
        <LogoMark size={84} bg={seller ? C.brand : '#fff'} />
      </Animated.View>
      <Text style={[st.kicker, { color: seller ? C.brand : C.brandDeep }]}>Cambiando a</Text>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Ionicons name={seller ? 'briefcase' : 'bag-handle'} size={24} color={seller ? C.white : C.brandInk} />
        <Text style={[st.title, { color: seller ? C.white : C.brandInk }]}>{seller ? 'Modo Emprendedor' : 'Modo Comprador'}</Text>
      </View>
    </Animated.View>
  );
}

const st = StyleSheet.create({
  root: { alignItems: 'center', justifyContent: 'center', gap: 10, zIndex: 90 },
  kicker: { marginTop: 14, fontSize: 13, fontWeight: '700', letterSpacing: 0.3 },
  title: { fontSize: 26, fontWeight: '900' },
});
