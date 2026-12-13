import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { C, R } from '../lib/theme';

export type IconName = keyof typeof Ionicons.glyphMap;

export function Button({
  title, onPress, variant = 'primary', icon, style, disabled, small,
}: {
  title: string; onPress?: () => void; variant?: 'primary' | 'brand' | 'outline' | 'deal' | 'ghost';
  icon?: IconName; style?: StyleProp<ViewStyle>; disabled?: boolean; small?: boolean;
}) {
  const bg = { primary: C.brandDeep, brand: C.brand, outline: C.white, deal: C.deal, ghost: 'transparent' }[variant];
  const fg = { primary: C.white, brand: C.brandInk, outline: C.brandDeep, deal: C.white, ghost: C.brandDeep }[variant];
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      style={({ pressed }) => [
        s.btn,
        small && { height: 36, paddingHorizontal: 14 },
        { backgroundColor: bg, opacity: disabled ? 0.45 : pressed ? 0.85 : 1 },
        variant === 'outline' && { borderWidth: 1.5, borderColor: C.brandDeep },
        style,
      ]}
    >
      {icon && <Ionicons name={icon} size={small ? 16 : 19} color={fg} />}
      <Text style={[s.btnText, { color: fg }, small && { fontSize: 13 }]}>{title}</Text>
    </Pressable>
  );
}

export function Chip({ label, active, onPress, icon }: { label: string; active?: boolean; onPress?: () => void; icon?: IconName }) {
  return (
    <Pressable onPress={onPress} style={[s.chip, active && s.chipActive]}>
      {icon && <Ionicons name={icon} size={14} color={active ? C.white : C.text} />}
      <Text style={[s.chipText, active && { color: C.white }]}>{label}</Text>
    </Pressable>
  );
}

export function Stepper({ value, onChange, min = 1 }: { value: number; onChange: (n: number) => void; min?: number }) {
  return (
    <View style={s.stepper}>
      <Pressable hitSlop={8} onPress={() => onChange(Math.max(min, value - 1))} style={s.stepBtn}>
        <Ionicons name="remove" size={16} color={value <= min ? C.mute : C.text} />
      </Pressable>
      <Text style={s.stepVal}>{value}</Text>
      <Pressable hitSlop={8} onPress={() => onChange(value + 1)} style={s.stepBtn}>
        <Ionicons name="add" size={16} color={C.text} />
      </Pressable>
    </View>
  );
}

/** Iniciales de la tienda para cuando aún no sube su logo. */
export function initials(name: string) {
  const w = name.trim().split(/\s+/).filter(Boolean);
  return ((w[0]?.[0] ?? '') + (w[1]?.[0] ?? '')).toUpperCase() || 'T';
}

/**
 * Logo de una tienda: la imagen subida; si no hay, el ícono antiguo o las iniciales.
 */
export function StoreLogo({ uri, emoji, name, size = 48, color, style }: { uri?: string; emoji?: string; name: string; size?: number; color?: string; style?: StyleProp<ViewStyle> }) {
  const box = { width: size, height: size, borderRadius: size / 2, alignItems: 'center' as const, justifyContent: 'center' as const, overflow: 'hidden' as const };
  if (uri) {
    return (
      <View style={[box, { backgroundColor: C.white }, style]}>
        <Image source={{ uri }} style={{ width: size, height: size }} accessibilityLabel={`Logo de ${name}`} />
      </View>
    );
  }
  if (emoji) return <View style={[box, { backgroundColor: color || C.brandSoft2 }, style]}><Text style={{ fontSize: size * 0.55 }}>{emoji}</Text></View>;
  return (
    <View style={[box, { backgroundColor: C.brandDeep }, style]}>
      <Text style={{ fontSize: size * 0.38, fontWeight: '900', color: C.white }}>{initials(name)}</Text>
    </View>
  );
}

/**
 * Bandera del Perú dibujada con vistas: el emoji de bandera se ve como "PE" en Windows.
 */
export function PeFlag({ h = 10 }: { h?: number }) {
  const w = Math.round(h * 1.5);
  return (
    <View style={{ flexDirection: 'row', width: w, height: h, borderRadius: 2, overflow: 'hidden', borderWidth: 0.5, borderColor: 'rgba(0,0,0,0.12)' }} accessibilityLabel="Perú">
      <View style={{ flex: 1, backgroundColor: '#D91023' }} />
      <View style={{ flex: 1, backgroundColor: '#FFFFFF' }} />
      <View style={{ flex: 1, backgroundColor: '#D91023' }} />
    </View>
  );
}

export function Badge({ text, color = C.deal, fg = C.white, flag }: { text: string; color?: string; fg?: string; flag?: boolean }) {
  return (
    <View style={[s.badge, { backgroundColor: color }, flag && { flexDirection: 'row', alignItems: 'center', gap: 4 }]}>
      {flag && <PeFlag h={8} />}
      <Text style={[s.badgeText, { color: fg }]}>{text}</Text>
    </View>
  );
}

export function SectionTitle({ title, action, onAction, icon }: { title: string; action?: string; onAction?: () => void; icon?: string }) {
  return (
    <View style={s.section}>
      <Text style={s.sectionTitle}>{icon ? `${icon} ` : ''}{title}</Text>
      {action && (
        <Pressable onPress={onAction} hitSlop={8} style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Text style={s.sectionAction}>{action}</Text>
          <Ionicons name="chevron-forward" size={14} color={C.sub} />
        </Pressable>
      )}
    </View>
  );
}

/** Cabecera simple para pantallas internas (con botón atrás). */
export function Header({ title, right, transparent, light, middle }: { title?: string; right?: React.ReactNode; transparent?: boolean; light?: boolean; middle?: React.ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[s.header, { paddingTop: insets.top + 6 }, transparent && { backgroundColor: 'transparent', borderBottomWidth: 0 }]}>
      <Pressable
        hitSlop={10}
        onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
        style={s.headerBtn}
        accessibilityLabel="Volver"
      >
        <Ionicons name="chevron-back" size={24} color={light ? C.white : C.text} />
      </Pressable>
      {middle ? <View style={{ flex: 1, marginHorizontal: 8 }}>{middle}</View> : <Text style={[s.headerTitle, light && { color: C.white }]} numberOfLines={1}>{title}</Text>}
      <View style={{ minWidth: 38, alignItems: 'flex-end' }}>{right}</View>
    </View>
  );
}

export function Stars({ value, size = 12 }: { value: number; size?: number }) {
  return (
    <View style={{ flexDirection: 'row' }}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Ionicons key={i} size={size} color={C.gold}
          name={value >= i ? 'star' : value >= i - 0.5 ? 'star-half' : 'star-outline'} />
      ))}
    </View>
  );
}

/** Cuenta regresiva hasta medianoche (ofertas del día). */
export function useCountdown() {
  const calc = () => {
    const now = new Date();
    const end = new Date(now);
    end.setHours(24, 0, 0, 0);
    return Math.max(0, Math.floor((end.getTime() - now.getTime()) / 1000));
  };
  const [left, setLeft] = useState(calc);
  useEffect(() => {
    const t = setInterval(() => setLeft(calc()), 1000);
    return () => clearInterval(t);
  }, []);
  const pad = (n: number) => String(n).padStart(2, '0');
  return [pad(Math.floor(left / 3600)), pad(Math.floor((left % 3600) / 60)), pad(left % 60)];
}

export function Countdown({ dark }: { dark?: boolean }) {
  const parts = useCountdown();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}>
      {parts.map((p, i) => (
        <View key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}>
          <View style={[s.cd, dark && { backgroundColor: C.text }]}><Text style={[s.cdText, dark && { color: C.white }]}>{p}</Text></View>
          {i < 2 && <Text style={{ fontWeight: '800', color: dark ? C.text : C.white }}>:</Text>}
        </View>
      ))}
    </View>
  );
}

export function Empty({ icon, title, text, action, onAction }: { icon: IconName; title: string; text: string; action?: string; onAction?: () => void }) {
  return (
    <View style={{ alignItems: 'center', padding: 32, gap: 10 }}>
      <View style={{ width: 84, height: 84, borderRadius: 42, backgroundColor: C.brandSoft, alignItems: 'center', justifyContent: 'center' }}>
        <Ionicons name={icon} size={40} color={C.brandDark} />
      </View>
      <Text style={{ fontSize: 17, fontWeight: '800', color: C.text }}>{title}</Text>
      <Text style={{ color: C.sub, textAlign: 'center', lineHeight: 20 }}>{text}</Text>
      {action && <Button title={action} onPress={onAction} style={{ marginTop: 6, alignSelf: 'stretch' }} />}
    </View>
  );
}

export const s = StyleSheet.create({
  btn: { height: 48, borderRadius: R.pill, paddingHorizontal: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  btnText: { fontSize: 15, fontWeight: '800' },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 13, height: 34, borderRadius: R.pill, backgroundColor: C.white, borderWidth: 1, borderColor: C.border },
  chipActive: { backgroundColor: C.brandDeep, borderColor: C.brandDeep },
  chipText: { fontSize: 13, fontWeight: '600', color: C.text },
  stepper: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: C.border, borderRadius: R.pill, backgroundColor: C.white },
  stepBtn: { width: 30, height: 30, alignItems: 'center', justifyContent: 'center' },
  stepVal: { minWidth: 26, textAlign: 'center', fontWeight: '700', color: C.text },
  badge: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4, alignSelf: 'flex-start' },
  badgeText: { fontSize: 10, fontWeight: '800' },
  section: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 14, paddingTop: 18, paddingBottom: 10 },
  sectionTitle: { fontSize: 17, fontWeight: '900', color: C.text },
  sectionAction: { fontSize: 13, color: C.sub, fontWeight: '600' },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingBottom: 10, backgroundColor: C.white, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: C.border },
  headerBtn: { width: 38, height: 38, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { flex: 1, textAlign: 'center', fontSize: 17, fontWeight: '800', color: C.text },
  cd: { backgroundColor: C.white, borderRadius: 4, paddingHorizontal: 4, paddingVertical: 1 },
  cdText: { fontWeight: '900', fontSize: 12, color: C.deal },
});
