import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LogoMark } from '../../components/Logo';
import { type IconName } from '../../components/ui';
import { useAuth } from '../../lib/auth';
import { useStore, type OrderStatus } from '../../lib/store';
import { C, R, shadow } from '../../lib/theme';

const STATUS: { id: OrderStatus; label: string; icon: IconName }[] = [
  { id: 'pagado', label: 'Pagado', icon: 'wallet-outline' },
  { id: 'preparando', label: 'Preparando', icon: 'cube-outline' },
  { id: 'en_camino', label: 'En camino', icon: 'bicycle-outline' },
  { id: 'entregado', label: 'Entregado', icon: 'checkmark-done-outline' },
];

export default function Account() {
  const insets = useSafeAreaInsets();
  const { s, dispatch } = useStore();
  const { user, signOut } = useAuth();

  const rows: { icon: IconName; label: string; detail?: string; onPress: () => void }[] = [
    { icon: 'notifications-outline', label: 'Notificaciones', detail: `${s.notifications.filter((n) => !n.read).length || ''}`, onPress: () => router.push('/notifications') },
    { icon: 'location-outline', label: 'Mi ubicación', detail: s.location ? (s.location.district ?? s.location.department) : 'Elegir', onPress: () => router.push('/location') },
    { icon: 'options-outline', label: 'Ajustes de notificaciones', detail: '', onPress: () => router.push('/notification-settings') },
    { icon: 'heart-outline', label: 'Favoritos', detail: `${s.favorites.length}`, onPress: () => router.push('/favorites') },
    { icon: 'storefront-outline', label: 'Tiendas que sigo', detail: `${s.following.length}`, onPress: () => router.push('/markets') },
    { icon: 'location-outline', label: 'Mis direcciones', detail: s.address?.district || 'Agregar', onPress: () => router.push('/checkout') },
    { icon: 'pricetag-outline', label: 'Cupones', detail: s.couponClaimed && !s.couponUsed ? 'S/ 20 disponible' : '0', onPress: () => router.push('/') },
    { icon: 'logo-whatsapp', label: 'Ayuda por WhatsApp', detail: 'Lun a dom', onPress: () => {} },
    { icon: 'shield-checkmark-outline', label: 'Compra protegida', detail: 'Reembolso si no llega', onPress: () => {} },
  ];

  // Un solo botón para el modo vendedor: abre el registro la primera vez y luego cambia de modo.
  const goSeller = () => {
    if (!user) return router.push('/login?next=/seller/onboarding');
    if (!s.seller) return router.push('/seller/onboarding');
    dispatch({ type: 'mode', mode: 'seller' });
  };

  return (
    <ScrollView contentContainerStyle={{ paddingBottom: 30 }}>
      <View style={[st.head, { paddingTop: insets.top + 14 }]}>
        {user ? (
          <>
            {user.photo ? <Image source={{ uri: user.photo }} style={st.avatar} /> : (
              <View style={st.avatar}><Text style={st.initial}>{user.name.charAt(0).toUpperCase()}</Text></View>
            )}
            <View style={{ flex: 1 }}>
              <Text style={st.name} numberOfLines={1}>{user.name}</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
                <Ionicons name="logo-google" size={12} color={C.brandDeep} />
                <Text style={st.sub} numberOfLines={1}>{user.email}</Text>
              </View>
            </View>
          </>
        ) : (
          <>
            <View style={st.avatar}><Ionicons name="person" size={30} color={C.brandDeep} /></View>
            <View style={{ flex: 1 }}>
              <Text style={st.name}>Hola 👋</Text>
              <Text style={st.sub}>Entra para ver tus pedidos y cupones</Text>
            </View>
            <Pressable style={st.loginBtn} onPress={() => router.push('/login')}>
              <Text style={st.loginText}>Entrar</Text>
            </Pressable>
          </>
        )}
      </View>

      <View style={[st.card, { marginTop: -24 }]}>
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

      {/* Modo Emprendedor */}
      <Pressable style={[st.seller, shadow]} onPress={goSeller} accessibilityRole="button">
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <LogoMark size={48} />
          <View style={{ flex: 1 }}>
            <Text style={st.sellerKicker}>MODO EMPRENDEDOR</Text>
            <Text style={st.sellerTitle}>{s.seller ? s.seller.storeName : '¿Tienes un negocio? Vende aquí'}</Text>
          </View>
          <View style={st.toggle}><View style={st.knob} /></View>
        </View>
        <Text style={st.sellerText}>
          {s.seller
            ? 'Cambia a tu panel de vendedor: pedidos, catálogo y ventas.'
            : 'Abre tu tienda gratis en 3 minutos con esta misma cuenta. 0% de comisión los primeros 3 meses.'}
        </Text>
        <View style={st.sellerCta}>
          <Text style={st.sellerCtaText}>{s.seller ? 'Ir a mi panel de vendedor' : 'Registrar mi negocio'}</Text>
          <Ionicons name="arrow-forward" size={16} color={C.brandInk} />
        </View>
      </Pressable>

      <View style={[st.card, { paddingVertical: 4 }]}>
        {rows.map((r, i) => (
          <Pressable key={r.label} style={[st.row, i < rows.length - 1 && st.rowBorder]} onPress={r.onPress}>
            <Ionicons name={r.icon} size={21} color={C.text} />
            <Text style={st.rowLabel}>{r.label}</Text>
            {!!r.detail && <Text style={st.rowDetail}>{r.detail}</Text>}
            <Ionicons name="chevron-forward" size={16} color={C.mute} />
          </Pressable>
        ))}
      </View>
      {user && (
        <Pressable style={{ alignItems: 'center', padding: 12 }} onPress={async () => { await signOut(); dispatch({ type: 'reset' }); router.replace('/login'); }}>
          <Text style={{ color: C.price, fontWeight: '800' }}>Cerrar sesión</Text>
        </Pressable>
      )}
      <Text style={{ textAlign: 'center', color: C.mute, fontSize: 11, marginTop: 4 }}>
        Tomanga v1.1 · Hecho para emprendedores peruanos{user?.demo ? ' · Modo demo' : ''}
      </Text>
      <Text style={{ textAlign: 'center', color: C.mute, fontSize: 10, marginTop: 2, paddingHorizontal: 20 }}>
        Tiendas de ejemplo con fotos de Amazon Berkeley Objects (CC BY 4.0).
      </Text>
    </ScrollView>
  );
}

const st = StyleSheet.create({
  head: { backgroundColor: C.brand, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingBottom: 40 },
  avatar: { width: 60, height: 60, borderRadius: 30, backgroundColor: C.white, alignItems: 'center', justifyContent: 'center', borderWidth: 3, borderColor: C.white },
  initial: { fontSize: 26, fontWeight: '900', color: C.brandDeep },
  name: { fontSize: 19, fontWeight: '900', color: C.brandInk },
  sub: { fontSize: 12, color: C.brandInk, flexShrink: 1 },
  loginBtn: { backgroundColor: C.brandDeep, borderRadius: R.pill, paddingHorizontal: 18, paddingVertical: 9 },
  loginText: { color: C.white, fontWeight: '800' },
  card: { backgroundColor: C.white, marginHorizontal: 12, marginBottom: 12, borderRadius: R.lg, padding: 14 },
  cardHead: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  cardTitle: { fontWeight: '900', fontSize: 15, color: C.text },
  link: { fontSize: 12, color: C.sub },
  status: { flex: 1, alignItems: 'center', gap: 6 },
  statusText: { fontSize: 12, color: C.text },
  dot: { position: 'absolute', right: -8, top: -4, minWidth: 17, height: 17, borderRadius: 9, backgroundColor: C.price, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 3 },
  dotText: { color: C.white, fontSize: 10, fontWeight: '800' },
  seller: { marginHorizontal: 12, marginBottom: 12, borderRadius: R.lg, padding: 16, backgroundColor: C.brandInk, gap: 10 },
  sellerKicker: { color: C.brand, fontWeight: '900', fontSize: 10.5, letterSpacing: 0.8 },
  sellerTitle: { color: C.white, fontWeight: '900', fontSize: 16, marginTop: 2 },
  sellerText: { color: '#C9D6B5', fontSize: 12.5, lineHeight: 18 },
  sellerCta: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, backgroundColor: C.brand, borderRadius: R.pill, height: 42 },
  sellerCtaText: { fontWeight: '900', color: C.brandInk },
  toggle: { width: 46, height: 26, borderRadius: 13, backgroundColor: '#4A5E33', padding: 3 },
  knob: { width: 20, height: 20, borderRadius: 10, backgroundColor: C.white },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14 },
  rowBorder: { borderBottomWidth: 1, borderBottomColor: C.border },
  rowLabel: { flex: 1, fontSize: 14, color: C.text },
  rowDetail: { fontSize: 12, color: C.sub },
});
