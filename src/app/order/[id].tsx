import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { ProductImage } from '../../components/ProductCard';
import { Button, Empty, Header, type IconName } from '../../components/ui';
import { PAYMENTS, SHIP_METHODS } from '../../data/peru';
import { useStore, type OrderStatus } from '../../lib/store';
import { C, R } from '../../lib/theme';
import { addDays, etaLabel, shortDate, soles, nowMs } from '../../lib/utils';

const STEPS: { id: OrderStatus; label: string; text: string; icon: IconName }[] = [
  { id: 'pagado', label: 'Pago confirmado', text: 'La tienda recibió tu pedido', icon: 'wallet' },
  { id: 'preparando', label: 'Preparando en la tienda', text: 'La tienda empaqueta tu pedido', icon: 'cube' },
  { id: 'en_camino', label: 'En camino', text: 'El motorizado / la agencia ya lo tiene', icon: 'bicycle' },
  { id: 'entregado', label: 'Entregado', text: '¡Disfrútalo! Califica a la tienda', icon: 'checkmark-done' },
];

export default function OrderScreen() {
  const { id, new: isNew } = useLocalSearchParams<{ id: string; new?: string }>();
  const { s, dispatch, product } = useStore();
  const o = s.orders.find((x) => x.id === id);
  if (!o) return (<View style={{ flex: 1 }}><Header title="Pedido" /><Empty icon="cube-outline" title="Pedido no encontrado" text="Revisa tu lista de pedidos." /></View>);

  const m = SHIP_METHODS.find((x) => x.id === o.method)!;
  const idx = STEPS.findIndex((x) => x.id === o.status);
  const from = new Date(o.createdAt);

  return (
    <View style={{ flex: 1 }}>
      <Header title={`Pedido ${o.id}`} />
      <ScrollView contentContainerStyle={{ padding: 12, gap: 12, paddingBottom: 40 }}>
        {isNew && (
          <View style={st.success}>
            <Ionicons name="checkmark-circle" size={44} color={C.brandDeep} />
            <Text style={st.successTitle}>¡Pedido confirmado!</Text>
            <Text style={{ color: C.brandInk, textAlign: 'center' }}>Te avisaremos en Tomanga, por correo y WhatsApp en cada paso.</Text>
          </View>
        )}
        <View style={st.block}>
          <Text style={st.eta}>
            {o.status === 'entregado' ? '✓ Entregado' : o.etaMin
              ? `Llega: ${shortDate(new Date(o.etaMin)) === shortDate(new Date(o.etaMax ?? o.etaMin)) ? shortDate(new Date(o.etaMin)) : `${shortDate(new Date(o.etaMin))} – ${shortDate(new Date(o.etaMax!))}`}`
              : `Llega: ${m.maxDays === 0 ? shortDate(from) : etaLabel(m.minDays, m.maxDays)}`}
          </Text>
          <Text style={st.small}>{m.name} · {o.address}</Text>
          <View style={{ marginTop: 14 }}>
            {STEPS.map((x, i) => {
              const done = i <= idx;
              return (
                <View key={x.id} style={{ flexDirection: 'row', gap: 12 }}>
                  <View style={{ alignItems: 'center' }}>
                    <View style={[st.dot, done && { backgroundColor: C.brandDeep }]}>
                      <Ionicons name={x.icon} size={14} color={done ? C.white : C.mute} />
                    </View>
                    {i < STEPS.length - 1 && <View style={[st.line, i < idx && { backgroundColor: C.brandDeep }]} />}
                  </View>
                  <View style={{ flex: 1, paddingBottom: 18 }}>
                    <Text style={{ fontWeight: '800', color: done ? C.text : C.mute }}>{x.label}</Text>
                    <Text style={[st.small, !done && { color: C.mute }]}>{x.text}</Text>
                  </View>
                </View>
              );
            })}
          </View>
          {idx < STEPS.length - 1 && (
            <Button small variant="outline" title="Simular siguiente estado (demo)" onPress={() => dispatch({ type: 'orderStatus', id: o.id, status: STEPS[idx + 1].id, at: nowMs() })} />
          )}
        </View>

        <View style={st.block}>
          <Text style={st.h}>Productos</Text>
          {o.lines.map((l, i) => {
            const p = product(l.productId);
            if (!p) return null;
            return (
              <View key={i} style={{ flexDirection: 'row', gap: 10, alignItems: 'center', paddingVertical: 6 }}>
                <ProductImage p={p} size={54} radius={8} />
                <View style={{ flex: 1 }}>
                  <Text numberOfLines={1} style={{ color: C.text }}>{p.title}</Text>
                  <Text style={st.small}>{[l.color, l.size].filter(Boolean).join(' · ')} x{l.qty}</Text>
                </View>
                <Text style={{ fontWeight: '800', color: C.text }}>{soles(l.unit * l.qty)}</Text>
              </View>
            );
          })}
          <View style={{ height: 1, backgroundColor: C.border, marginVertical: 8 }} />
          <Text style={st.small}>Pagado con {PAYMENTS.find((p) => p.id === o.payment)?.name} · {shortDate(from)}</Text>
          <Text style={{ fontWeight: '900', fontSize: 18, color: C.price, marginTop: 4 }}>Total {soles(o.total)}</Text>
          {o.discount > 0 && <Text style={[st.small, { color: C.deal }]}>Incluye cupón de {soles(o.discount)}</Text>}
        </View>
        <Button title="Seguir comprando" onPress={() => router.replace('/')} />
        <Text style={[st.small, { textAlign: 'center' }]}>Cambios gratis hasta el {shortDate(addDays(7 + m.maxDays, from))}</Text>
      </ScrollView>
    </View>
  );
}

const st = StyleSheet.create({
  success: { backgroundColor: C.brand, borderRadius: R.lg, padding: 18, alignItems: 'center', gap: 4 },
  successTitle: { fontSize: 20, fontWeight: '900', color: C.brandInk },
  block: { backgroundColor: C.white, borderRadius: R.lg, padding: 14 },
  eta: { fontSize: 17, fontWeight: '900', color: C.brandDeep },
  small: { fontSize: 12, color: C.sub },
  h: { fontWeight: '900', fontSize: 15, color: C.text, marginBottom: 6 },
  dot: { width: 28, height: 28, borderRadius: 14, backgroundColor: C.bg, alignItems: 'center', justifyContent: 'center' },
  line: { width: 2, flex: 1, backgroundColor: C.border, marginVertical: 2 },
});
