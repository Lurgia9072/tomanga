import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LogoMark } from '../../components/Logo';
import { SellerDashboard } from '../../components/SellerDashboard';
import { type IconName } from '../../components/ui';
import { useStore, type OrderStatus } from '../../lib/store';
import { C, R } from '../../lib/theme';

const STATUS: { id: OrderStatus; label: string; icon: IconName }[] = [
  { id: 'pagado', label: 'Pagado', icon: 'wallet-outline' },
  { id: 'preparando', label: 'Preparando', icon: 'cube-outline' },
  { id: 'en_camino', label: 'En camino', icon: 'bicycle-outline' },
  { id: 'entregado', label: 'Entregado', icon: 'checkmark-done-outline' },
];

export default function Account() {
  const { s } = useStore();
  return s.mode === 'seller' && s.seller ? <SellerDashboard /> : <BuyerAccount />;
}

function BuyerAccount() {
  const insets = useSafeAreaInsets();
  const { s, dispatch } = useStore();

  const rows: { icon: IconName; label: string; detail?: string; onPress: () => void }[] = [
    { icon: 'heart-outline', label: 'Favoritos', detail: `${s.favorites.length}`, onPress: () => router.push('/favorites') },
    { icon: 'storefront-outline', label: 'Tiendas que sigo', detail: `${s.following.length}`, onPress: () => router.push('/markets') },
    { icon: 'location-outline', label: 'Mis direcciones', detail: s.address ? s.address.district : 'Agregar', onPress: () => router.push('/checkout') },
    { icon: 'pricetag-outline', label: 'Cupones', detail: s.couponClaimed && !s.couponUsed ? 'S/ 20 disponible' : '0', onPress: () => router.push('/') },
    { icon: 'logo-whatsapp', label: 'Ayuda por WhatsApp', detail: 'Lun a dom', onPress: () => {} },
    { icon: 'shield-checkmark-outline', label: 'Compra protegida', detail: 'Reembolso si no llega', onPress: () => {} },
  ];

  return (
    <ScrollView contentContainerStyle={{ paddingBottom: 30 }}>
      <View style={[st.head, { paddingTop: insets.top + 14 }]}>
        <View style={st.avatar}><Ionicons name="person" size={30} color={C.brandDeep} /></View>
        <View style={{ flex: 1 }}>
          <Text style={st.name}>{s.address?.name ?? 'Hola, cliente'}</Text>
          <Text style={st.sub}>Lima, Perú · Cliente Tomanga</Text>
        </View>
      </View>

      <View style={st.card}>
        <Pressable style={st.cardHead} onPress={() => router.push('/orders')}>
          <Text style={st.cardTitle}>Mis pedidos</Text>
          <Text style={st.link}>Ver todos <Ionicons name="chevron-forward" size={12} /></Text>
        </Pressable>
        <View style={{ flexDirection: 'row' }}>
          {STATUS.map((x) => {
            const n = s.orders.filter((o) => o.status === x.id).length;
            return (
              <Pressable key={x.id} style={st.status} onPress={() => router.push('/orders')}>
                <View>
                  <Ionicons name={x.icon} size={26} color={C.text} />
                  {n > 0 && <View style={st.dot}><Text style={st.dotText}>{n}</Text></View>}
                </View>
                <Text style={st.statusText}>{x.label}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* Llamado a vender */}
      <Pressable
        style={st.sell}
        onPress={() => (s.seller ? dispatch({ type: 'mode', mode: 'seller' }) : router.push('/seller/onboarding'))}
      >
        <LogoMark size={46} />
        <View style={{ flex: 1 }}>
          <Text style={st.sellTitle}>{s.seller ? 'Ir a mi tienda' : '¿Tienes tienda en Gamarra?'}</Text>
          <Text style={st.sellText}>{s.seller ? s.seller.storeName : 'Vende a todo el Perú. 0% de comisión por 3 meses.'}</Text>
        </View>
        <Ionicons name="arrow-forward-circle" size={30} color={C.brandDeep} />
      </Pressable>

      <View style={[st.card, { paddingVertical: 4 }]}>
        {rows.map((r, i) => (
          <Pressable key={r.label} style={[st.row, i < rows.length - 1 && st.rowBorder]} onPress={r.onPress}>
            <Ionicons name={r.icon} size={21} color={C.text} />
            <Text style={st.rowLabel}>{r.label}</Text>
            {r.detail && <Text style={st.rowDetail}>{r.detail}</Text>}
            <Ionicons name="chevron-forward" size={16} color={C.mute} />
          </Pressable>
        ))}
      </View>
      <Text style={{ textAlign: 'center', color: C.mute, fontSize: 11, marginTop: 10 }}>Tomanga v1.0 · Hecho para emprendedores peruanos 🇵🇪</Text>
    </ScrollView>
  );
}

const st = StyleSheet.create({
  head: { backgroundColor: C.brand, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingBottom: 20, marginBottom: 12 },
  avatar: { width: 60, height: 60, borderRadius: 30, backgroundColor: C.white, alignItems: 'center', justifyContent: 'center' },
  name: { fontSize: 19, fontWeight: '900', color: C.brandInk },
  sub: { fontSize: 12, color: C.brandInk },
  card: { backgroundColor: C.white, marginHorizontal: 12, marginBottom: 12, borderRadius: R.lg, padding: 14 },
  cardHead: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  cardTitle: { fontWeight: '900', fontSize: 15, color: C.text },
  link: { fontSize: 12, color: C.sub },
  status: { flex: 1, alignItems: 'center', gap: 6 },
  statusText: { fontSize: 12, color: C.text },
  dot: { position: 'absolute', right: -8, top: -4, minWidth: 17, height: 17, borderRadius: 9, backgroundColor: C.price, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 3 },
  dotText: { color: C.white, fontSize: 10, fontWeight: '800' },
  sell: { marginHorizontal: 12, marginBottom: 12, borderRadius: R.lg, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: C.brandSoft2, borderWidth: 1, borderColor: C.brand },
  sellTitle: { fontWeight: '900', fontSize: 15, color: C.brandInk },
  sellText: { fontSize: 12, color: C.brandDeep, marginTop: 2 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14 },
  rowBorder: { borderBottomWidth: 1, borderBottomColor: C.border },
  rowLabel: { flex: 1, fontSize: 14, color: C.text },
  rowDetail: { fontSize: 12, color: C.sub },
});
