import { Text, View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';
import { C } from '../lib/theme';

const SPARKLE = 'M81 13 l2.2 5.3 5.3 2.2 -5.3 2.2 -2.2 5.3 -2.2 -5.3 -5.3 -2.2 5.3 -2.2 Z';

/** Destello del logo, separado para poder animarlo. */
export function Sparkle({ size = 20, color = '#fff' }: { size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="73.5 13 15 15">
      <Path d={SPARKLE} fill={color} />
    </Svg>
  );
}

/** Logo original de Tomanga: bolsa de compras con una "T" y el color de marca #B9D175. */
export function LogoMark({ size = 40, bg = C.brand, sparkle = true }: { size?: number; bg?: string; sparkle?: boolean }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Rect x={0} y={0} width={100} height={100} rx={26} fill={bg} />
      <Path d="M37 40 V32 a13 13 0 0 1 26 0 V40" stroke={C.brandDeep} strokeWidth={6.5} fill="none" strokeLinecap="round" />
      <Path d="M21 38 h58 l-4.5 39 a9 9 0 0 1 -9 8 H34.5 a9 9 0 0 1 -9 -8 Z" fill={C.brandDeep} />
      <Rect x={36} y={49} width={28} height={7} rx={3.5} fill={bg} />
      <Rect x={46.5} y={49} width={7} height={26} rx={3.5} fill={bg} />
      {sparkle && <Path d={SPARKLE} fill="#fff" />}
    </Svg>
  );
}

export function Logo({ size = 34, light = false }: { size?: number; light?: boolean }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
      <LogoMark size={size} bg={light ? '#fff' : C.brand} />
      <Text style={{ fontSize: size * 0.62, fontWeight: '900', color: C.brandInk, letterSpacing: -0.5 }}>
        tomanga
      </Text>
    </View>
  );
}
