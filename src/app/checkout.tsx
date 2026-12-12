import { Ionicons } from '@expo/vector-icons';
import { Redirect, router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ProductImage } from '../components/ProductCard';
import { Button, Empty, Header } from '../components/ui';
import { DEPARTMENTS, FREE_SHIPPING_FROM, PAYMENTS, SHIP_METHODS, type PaymentId, type ShipMethod } from '../data/peru';
import { useAuth } from '../lib/auth';
import { endOfDayIn, estimateDelivery, type CustomerLocation } from '../lib/delivery';
import { useCartTotals, useStore } from '../lib/store';
import { C, R } from '../lib/theme';
import { etaLabel, newOrderId, soles, unitPrice } from '../lib/utils';

/** Espera a que carguen la sesión y los datos guardados, para que el formulario salga completo. */
export default function Checkout() {
  const { user, status } = useAuth();
  const { s } = useStore();
  // Se puede mirar sin cuenta, pero para pagar hay que entrar (como en Temu).
  if (!user) return status === 'loading' ? <View style={{ flex: 1 }} /> : <Redirect href="/login?next=/checkout" />;
  if (!s.hydrated) return <View style={{ flex: 1 }} />;
  return <CheckoutForm userName={user.name} />;
}

function CheckoutForm({ userName }: { userName: string }) {
  const insets = useSafeAreaInsets();
  const { s, dispatch, product, storeOf, now } = useStore();
  const t = useCartTotals();
  const [name, setName] = useState(s.address?.name || userName || '');
  const [phone, setPhone] = useState(s.address?.phone ?? '');
  const [department, setDepartment] = useState(s.address?.department || s.location?.department || 'Lima');
  const [district, setDistrict] = useState(s.address?.district || s.location?.district || '');
  const [line, setLine] = useState(s.address?.line ?? '');
  const [deptOpen, setDeptOpen] = useState(false);
  const isLima = department === 'Lima' || department === 'Callao';
  const methods = SHIP_METHODS.filter((m) => (isLima ? !m.provinceOnly : !m.limaOnly));
  const [methodId, setMethodId] = useState<ShipMethod['id']>(isLima ? 'standard' : 'agency');
  const method = methods.find((m) => m.id === methodId) ?? methods[0];
  const [payment, setPayment] = useState<PaymentId>('yape');
  const lines = s.cart.filter((l) => l.selected);
  // Fecha de entrega: según dónde están las tiendas del pedido y dónde está el cliente.
  const markets = lines.map((l) => storeOf(product(l.productId)?.store ?? '')?.market).filter((m): m is NonNullable<typeof m> => !!m);
  const sameSpot = s.location && s.location.department === department && (!isLima || s.location.district === district);
  const custLoc: CustomerLocation = { department, district: isLima ? district || undefined : undefined, point: sameSpot ? s.location?.point : undefined, source: 'manual' };
  const eta = estimateDelivery(markets.length ? markets : ['gamarra'], custLoc, now);
  const methodEta = (m: ShipMethod): [number, number] =>
    m.id === 'pickup' ? [0, 0] : m.id === 'express' ? [eta.minDays, eta.minDays] : m.id === 'standard' ? [Math.max(1, eta.minDays), Math.max(1, eta.maxDays) + 1] : [eta.minDays, eta.maxDays];
  const freeShip = isLima && t.subtotal >= FREE_SHIPPING_FROM && method.id !== 'express';
  const shipping = method.id === 'pickup' || freeShip ? 0 : method.cost;
  const total = Math.max(0, t.subtotal - t.coupon + shipping);
  const valid = name.trim().length > 1 && /^9\d{8}$/.test(phone) && (method.id === 'pickup' || (district.trim() && line.trim()));
  const pays = useMemo(() => PAYMENTS.filter((p) => p.id !== 'cod' || isLima), [isLima]);

  if (lines.length === 0) return (
    <View style={{ flex: 1 }}><Header title="Pagar" /><Empty icon="cart-outline" title="No hay productos seleccionados" text="Selecciona productos en tu carrito." action="Ir al carrito" onAction={() => router.replace('/cart')} /></View>
  );

  const placeOrder = () => {
    if (!valid) return;
    dispatch({ type: 'address', address: { name, phone, department, district, line } });
    const { id, createdAt } = newOrderId();
    dispatch({
      type: 'order',
      order: {
        id, createdAt,
        lines: lines.map((l) => { const p = product(l.productId)!; return { productId: p.id, qty: l.qty, unit: unitPrice(p, t.qtyByProduct[p.id]), color: l.color, size: l.size }; }),
        subtotal: t.subtotal, shipping, discount: t.coupon, total,
        method: method.id, payment, department,
        address: method.id === 'pickup' ? 'Recojo en tienda' : `${line}, ${district}, ${department}`,
        status: 'pagado',
        etaMin: endOfDayIn(methodEta(method)[0], createdAt),
        etaMax: endOfDayIn(methodEta(method)[1], createdAt),
      },
    });
    router.replace(`/order/${id}?new=1`);
  };

  return (
    <View style={{ flex: 1 }}>
      <Header title="Confirmar pedido" />
      <ScrollView contentContainerStyle={{ padding: 12, gap: 12, paddingBottom: 30 }}>
        {/* Dirección */}
        <View style={st.block}>
          <Text style={st.h}><Ionicons name="location" size={16} /> ¿Dónde lo recibes?</Text>
          <Pressable style={st.select} onPress={() => setDeptOpen(!deptOpen)}>
            <Text style={{ color: C.sub, fontSize: 12 }}>Departamento</Text>
            <Text style={{ flex: 1, textAlign: 'right', fontWeight: '800', color: C.text }}>{department}</Text>
            <Ionicons name={deptOpen ? 'chevron-up' : 'chevron-down'} size={16} color={C.sub} />
          </Pressable>
          {deptOpen && (
            <View style={st.deptWrap}>
              {DEPARTMENTS.map((d) => (
                <Pressable key={d.name} style={[st.dept, department === d.name && st.deptOn]} onPress={() => {
                  setDepartment(d.name); setDeptOpen(false);
                  const lima = d.name === 'Lima' || d.name === 'Callao';
                  setMethodId(lima ? 'standard' : 'agency');
                  if (!lima && payment === 'cod') setPayment('yape');
                }}>
                  <Text style={[{ fontSize: 12.5, color: C.text }, department === d.name && { color: C.brandDeep, fontWeight: '800' }]}>{d.name}</Text>
                </Pressable>
              ))}
            </View>
          )}
          <Field label="Nombre y apellido" value={name} onChange={setName} placeholder="Ej. María Quispe" />
          <Field label="Celular" value={phone} onChange={(v) => setPhone(v.replace(/\D/g, '').slice(0, 9))} placeholder="9XX XXX XXX" keyboard="phone-pad" error={phone.length > 0 && !/^9\d{8}$/.test(phone) ? 'Debe tener 9 dígitos y empezar con 9' : undefined} />
          {method.id !== 'pickup' && (
            <>
              <Field label={isLima ? 'Distrito' : 'Provincia / ciudad'} value={district} onChange={setDistrict} placeholder={isLima ? 'Ej. San Juan de Lurigancho' : 'Ej. Juliaca'} />
              <Field label={isLima ? 'Dirección y referencia' : 'Agencia de preferencia (Shalom, Olva...)'} value={line} onChange={setLine} placeholder={isLima ? 'Av., número, referencia' : 'Ej. Shalom Juliaca Centro'} />
            </>
          )}
        </View>

        {/* Envío */}
        <View style={st.block}>
          <Text style={st.h}><Ionicons name="car" size={16} /> Tipo de envío</Text>
          <View style={st.etaBox}>
            <Text style={{ fontWeight: '900', color: C.brandInk }}>{eta.title} · {eta.dates}</Text>
            <Text style={st.small}>{eta.reason}</Text>
          </View>
          {methods.map((m) => {
            const on = m.id === method.id;
            const cost = m.id === 'pickup' || (isLima && t.subtotal >= FREE_SHIPPING_FROM && m.id !== 'express') ? 0 : m.cost;
            return (
              <Pressable key={m.id} style={[st.opt, on && st.optOn]} onPress={() => setMethodId(m.id)}>
                <Ionicons name={m.icon as 'bus'} size={22} color={on ? C.brandDeep : C.sub} />
                <View style={{ flex: 1 }}>
                  <Text style={{ fontWeight: '800', color: C.text }}>{m.name}</Text>
                  <Text style={st.small}>{m.detail}</Text>
                  <Text style={[st.small, { color: C.brandDeep, fontWeight: '800' }]}>{m.id === 'pickup' ? 'Recógelo hoy' : `Llega: ${etaLabel(...methodEta(m))}`}</Text>
                </View>
                <Text style={{ fontWeight: '900', color: cost === 0 ? C.brandDeep : C.text }}>{cost === 0 ? 'GRATIS' : soles(cost)}</Text>
              </Pressable>
            );
          })}
        </View>

        {/* Pago */}
        <View style={st.block}>
          <Text style={st.h}><Ionicons name="wallet" size={16} /> Método de pago</Text>
          {pays.map((p) => {
            const on = p.id === payment;
            return (
              <Pressable key={p.id} style={[st.opt, on && st.optOn]} onPress={() => setPayment(p.id)}>
                <View style={[st.payIcon, { backgroundColor: p.color }]}><Ionicons name={p.icon as 'card'} size={16} color={C.white} /></View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontWeight: '800', color: C.text }}>{p.name}</Text>
                  <Text style={st.small}>{p.detail}</Text>
                </View>
                <Ionicons name={on ? 'radio-button-on' : 'radio-button-off'} size={20} color={on ? C.brandDeep : C.mute} />
              </Pressable>
            );
          })}
        </View>

        {/* Resumen */}
        <View style={st.block}>
          <Text style={st.h}>Resumen ({t.count} productos)</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, marginBottom: 10 }}>
            {lines.map((l) => { const p = product(l.productId)!; return (
              <View key={l.key}><ProductImage p={p} size={58} radius={8} /><Text style={st.qty}>x{l.qty}</Text></View>
            ); })}
          </ScrollView>
          <Row label="Precio normal" value={soles(t.listTotal)} strike />
          <Row label="Subtotal (con precio por mayor)" value={soles(t.subtotal)} />
          {t.coupon > 0 && <Row label="Cupón de bienvenida" value={`- ${soles(t.coupon)}`} color={C.deal} />}
          <Row label="Envío" value={shipping === 0 ? 'GRATIS' : soles(shipping)} color={shipping === 0 ? C.brandDeep : undefined} />
          <View style={st.sep} />
          <Row label="Total" value={soles(total)} big />
          <Text style={{ color: C.deal, fontWeight: '800', fontSize: 12, textAlign: 'right' }}>Ahorras {soles(t.listTotal - total + shipping)}</Text>
        </View>
        <Text style={{ fontSize: 11, color: C.sub, textAlign: 'center' }}>
          <Ionicons name="lock-closed" size={11} /> Tu pago queda protegido hasta que recibas tu pedido.
        </Text>
      </ScrollView>
      <View style={[st.bottom, { paddingBottom: Math.max(insets.bottom, 10) }]}>
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 12, color: C.sub }}>Total a pagar</Text>
          <Text style={{ fontSize: 21, fontWeight: '900', color: C.price }}>{soles(total)}</Text>
        </View>
        <Button title={valid ? `Pagar con ${PAYMENTS.find((p) => p.id === payment)!.name}` : 'Completa tus datos'} variant="deal" disabled={!valid} onPress={placeOrder} />
      </View>
    </View>
  );
}

function Field({ label, value, onChange, placeholder, keyboard, error }: { label: string; value: string; onChange: (v: string) => void; placeholder: string; keyboard?: 'phone-pad'; error?: string }) {
  return (
    <View style={{ marginTop: 10 }}>
      <Text style={{ fontSize: 12, color: C.sub, marginBottom: 4 }}>{label}</Text>
      <TextInput value={value} onChangeText={onChange} placeholder={placeholder} placeholderTextColor={C.mute} keyboardType={keyboard} style={[st.input, error && { borderColor: C.price }]} />
      {error && <Text style={{ color: C.price, fontSize: 11, marginTop: 3 }}>{error}</Text>}
    </View>
  );
}

function Row({ label, value, strike, color, big }: { label: string; value: string; strike?: boolean; color?: string; big?: boolean }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 3 }}>
      <Text style={{ color: big ? C.text : C.sub, fontWeight: big ? '900' : '400', fontSize: big ? 16 : 13 }}>{label}</Text>
      <Text style={{ color: color ?? (big ? C.price : C.text), fontWeight: big ? '900' : '600', fontSize: big ? 18 : 13, textDecorationLine: strike ? 'line-through' : 'none' }}>{value}</Text>
    </View>
  );
}

const st = StyleSheet.create({
  etaBox: { backgroundColor: C.brandSoft, borderRadius: R.md, padding: 10, marginBottom: 8, gap: 2 },
  block: { backgroundColor: C.white, borderRadius: R.lg, padding: 14 },
  h: { fontWeight: '900', fontSize: 15, color: C.text, marginBottom: 6 },
  select: { flexDirection: 'row', alignItems: 'center', gap: 8, borderWidth: 1, borderColor: C.border, borderRadius: R.sm, padding: 12, marginTop: 4 },
  deptWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, paddingTop: 8 },
  dept: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: R.sm, backgroundColor: C.bg },
  deptOn: { backgroundColor: C.brandSoft2 },
  input: { borderWidth: 1, borderColor: C.border, borderRadius: R.sm, paddingHorizontal: 12, height: 44, fontSize: 15, color: C.text },
  opt: { flexDirection: 'row', alignItems: 'center', gap: 12, borderWidth: 1.5, borderColor: C.border, borderRadius: R.md, padding: 12, marginTop: 8 },
  optOn: { borderColor: C.brandDeep, backgroundColor: C.brandSoft },
  small: { fontSize: 12, color: C.sub },
  payIcon: { width: 32, height: 32, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  qty: { position: 'absolute', right: 2, bottom: 2, backgroundColor: 'rgba(0,0,0,0.6)', color: C.white, fontSize: 10, paddingHorizontal: 4, borderRadius: 4, overflow: 'hidden' },
  sep: { height: 1, backgroundColor: C.border, marginVertical: 6 },
  bottom: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: C.white, paddingHorizontal: 14, paddingTop: 10, borderTopWidth: 1, borderTopColor: C.border },
});
