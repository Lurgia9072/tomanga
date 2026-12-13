import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStore } from '../lib/store';
import { C, R } from '../lib/theme';
import { saleType, soles } from '../lib/utils';
import { StoreLogo, type IconName } from './ui';

// Ventas de ejemplo de los últimos 7 días (en producción vienen del backend).
const WEEK = [
  { d: 'Lun', v: 420 }, { d: 'Mar', v: 380 }, { d: 'Mié', v: 610 }, { d: 'Jue', v: 540 },
  { d: 'Vie', v: 890 }, { d: 'Sáb', v: 1240 }, { d: 'Hoy', v: 735 },
];

/** Barras de una sola serie: sin leyenda, valor solo en el máximo; tocar una barra muestra su valor. */
function SalesChart() {
  const [sel, setSel] = useState<number | null>(null);
  const max = Math.max(...WEEK.map((x) => x.v));
  const maxIdx = WEEK.findIndex((x) => x.v === max);
  const H = 110;
  const shown = sel ?? maxIdx;
  return (
    <View accessibilityLabel={`Ventas de la semana: ${WEEK.map((x) => `${x.d} ${soles(x.v)}`).join(', ')}`}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', height: H + 20, gap: 2, borderBottomWidth: 1, borderBottomColor: C.border }}>
        {WEEK.map((x, i) => (
          <Pressable key={x.d} style={{ flex: 1, height: H + 20, justifyContent: 'flex-end', alignItems: 'center' }} onPress={() => setSel(sel === i ? null : i)}>
            {i === shown && <Text style={st.barVal} numberOfLines={1}>{`S/${x.v.toLocaleString('en-US')}`}</Text>}
            <View style={{ width: '58%', height: (x.v / max) * H, backgroundColor: C.chart, borderTopLeftRadius: 4, borderTopRightRadius: 4, opacity: sel === null || sel === i ? 1 : 0.45 }} />
          </Pressable>
        ))}
      </View>
      <View style={{ flexDirection: 'row', gap: 2, marginTop: 4 }}>
        {WEEK.map((x) => <Text key={x.d} style={st.barLabel}>{x.d}</Text>)}
      </View>
    </View>
  );
}

export function SellerDashboard() {
  const insets = useSafeAreaInsets();
  const { s, dispatch } = useStore();
  const seller = s.seller!;
  const tasks = [
    { done: s.sellerProducts.length > 0, text: 'Publica tu primer producto', go: '/seller/new-product' },
    { done: s.sellerProducts.some((p) => saleType(p) !== 'menor'), text: 'Activa precio por mayor (vendes 3x más)', go: '/seller/new-product' },
    { done: s.sellerProducts.some((p) => p.tags.includes('express')), text: 'Ofrece envío express en Lima', go: '/seller/new-product' },
    { done: false, text: 'Únete a las Ofertas relámpago del sábado', go: '/catalogo' },
  ];

  const actions: { icon: IconName; label: string; go: string }[] = [
    { icon: 'add-circle', label: 'Publicar', go: '/seller/new-product' },
    { icon: 'shirt', label: 'Catálogo', go: '/catalogo' },
    { icon: 'receipt', label: 'Ventas', go: '/ventas' },
    { icon: 'storefront', label: 'Mi tienda', go: '/store/mine' },
  ];

  return (
    <ScrollView contentContainerStyle={{ paddingBottom: 30 }}>
      <View style={[st.head, { paddingTop: insets.top + 12 }]}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <StoreLogo uri={seller.logoUri} emoji={seller.logoUri ? undefined : seller.logo} color={seller.color} name={seller.storeName} size={46} style={st.logoBox} />
          <View style={{ flex: 1 }}>
            <Text style={st.name}>{seller.storeName}</Text>
            <Text style={st.loc} numberOfLines={1}>📍 {seller.gallery ? `${seller.gallery} · ${seller.level} · Stand ${seller.stand}` : [seller.address, seller.area].filter(Boolean).join(' · ')}</Text>
          </View>
          <Pressable style={st.switch} onPress={() => dispatch({ type: 'mode', mode: 'buyer' })}>
            <Ionicons name="bag-handle" size={14} color={C.brandInk} />
            <Text style={{ fontSize: 11, fontWeight: '800', color: C.brandInk }}>Modo comprador</Text>
          </Pressable>
        </View>
        <View style={st.kpis}>
          {[[soles(735), 'Ventas hoy'], ['4', 'Por preparar'], ['1,284', 'Visitas'], ['3.8%', 'Conversión']].map(([v, l]) => (
            <View key={l} style={{ flex: 1, alignItems: 'center' }}>
              <Text style={st.kpiV}>{v}</Text>
              <Text style={st.kpiL}>{l}</Text>
            </View>
          ))}
        </View>
      </View>

      <View style={st.actions}>
        {actions.map((a) => (
          <Pressable key={a.label} style={{ alignItems: 'center', flex: 1, gap: 6 }} onPress={() => router.push(a.go as '/')}>
            <View style={st.actIcon}><Ionicons name={a.icon} size={24} color={C.brandDeep} /></View>
            <Text style={{ fontSize: 12, fontWeight: '700', color: C.text }}>{a.label}</Text>
          </Pressable>
        ))}
      </View>

      <Pressable style={st.alert} onPress={() => router.push('/ventas')}>
        <Ionicons name="time" size={20} color={C.deal} />
        <Text style={{ flex: 1, color: C.text, fontSize: 13 }}><Text style={{ fontWeight: '900' }}>4 pedidos</Text> deben despacharse antes de las 2 p. m. para llegar hoy.</Text>
        <Ionicons name="chevron-forward" size={16} color={C.sub} />
      </Pressable>

      <View style={st.card}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 }}>
          <Text style={st.h}>Ventas de la semana</Text>
          <Text style={{ fontWeight: '900', color: C.text }}>{soles(WEEK.reduce((n, x) => n + x.v, 0))}</Text>
        </View>
        <SalesChart />
      </View>

      <View style={st.card}>
        <Text style={st.h}>🚀 Para vender más</Text>
        {tasks.map((t) => (
          <Pressable key={t.text} style={st.task} onPress={() => router.push(t.go as '/')}>
            <Ionicons name={t.done ? 'checkmark-circle' : 'ellipse-outline'} size={22} color={t.done ? C.brandDeep : C.mute} />
            <Text style={[{ flex: 1, color: C.text }, t.done && { color: C.sub, textDecorationLine: 'line-through' }]}>{t.text}</Text>
            {!t.done && <Ionicons name="chevron-forward" size={16} color={C.mute} />}
          </Pressable>
        ))}
      </View>

      <View style={st.card}>
        <Text style={st.h}>💰 Tu dinero</Text>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <View>
            <Text style={{ fontSize: 22, fontWeight: '900', color: C.text }}>{soles(2380.5)}</Text>
            <Text style={{ fontSize: 12, color: C.sub }}>Disponible · se abona a tu Yape {seller.yape.slice(0, 3)}••••••</Text>
          </View>
          <Pressable style={st.withdraw}><Text style={{ color: C.white, fontWeight: '800' }}>Retirar</Text></Pressable>
        </View>
        <Text style={{ fontSize: 11.5, color: C.sub, marginTop: 8 }}>Recibes tu pago 48 h después de la entrega. Comisión: 0% los primeros 3 meses, luego 6%.</Text>
      </View>
    </ScrollView>
  );
}

const st = StyleSheet.create({
  logoBox: { borderWidth: 2, borderColor: C.brand },
  head: { backgroundColor: C.brandInk, paddingHorizontal: 16, paddingBottom: 16, gap: 14 },
  name: { fontSize: 19, fontWeight: '900', color: C.white },
  loc: { fontSize: 12, color: '#C9D6B5' },
  switch: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: C.brand, borderRadius: R.pill, paddingHorizontal: 10, paddingVertical: 6 },
  kpis: { flexDirection: 'row', backgroundColor: C.white, borderRadius: R.md, paddingVertical: 12 },
  kpiV: { fontWeight: '900', fontSize: 15, color: C.text },
  kpiL: { fontSize: 11, color: C.sub, marginTop: 2 },
  actions: { flexDirection: 'row', backgroundColor: C.white, margin: 12, borderRadius: R.lg, paddingVertical: 14 },
  actIcon: { width: 50, height: 50, borderRadius: 25, backgroundColor: C.brandSoft, alignItems: 'center', justifyContent: 'center' },
  alert: { flexDirection: 'row', alignItems: 'center', gap: 10, marginHorizontal: 12, backgroundColor: '#FFF4EE', borderRadius: R.md, padding: 12, borderWidth: 1, borderColor: '#FFD2BF' },
  card: { backgroundColor: C.white, margin: 12, marginBottom: 0, borderRadius: R.lg, padding: 14 },
  h: { fontWeight: '900', fontSize: 15, color: C.text, marginBottom: 6 },
  barVal: { fontSize: 10.5, fontWeight: '800', color: C.text, marginBottom: 3 },
  barLabel: { flex: 1, textAlign: 'center', fontSize: 11, color: C.sub },
  task: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10, borderTopWidth: 1, borderTopColor: C.border },
  withdraw: { backgroundColor: C.brandDeep, borderRadius: R.pill, paddingHorizontal: 18, paddingVertical: 10 },
});
