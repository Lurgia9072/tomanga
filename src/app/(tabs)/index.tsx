import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SearchBar } from '../../components/SearchBar';
import { estimateDelivery, kmToMarket } from '../../lib/delivery';
import { rankForYou } from '../../lib/foryou';
import { Logo } from '../../components/Logo';
import { ProductGrid, ProductImage } from '../../components/ProductCard';
import { Button, Chip, Countdown, SectionTitle } from '../../components/ui';
import { CATEGORIES, MARKETS } from '../../data/catalog';
import { useStore } from '../../lib/store';
import { C, R, shadow } from '../../lib/theme';
import { discount, soles } from '../../lib/utils';

const FEEDS = [
  { id: 'all', label: 'Para ti' },
  { id: 'top', label: 'Más vendidos' },
  { id: 'mayoreo', label: 'Por mayor' },
  { id: 'express', label: 'Llega hoy' },
  { id: 'peru', label: 'Hecho en Perú' },
  { id: 'nuevo', label: 'Novedades' },
] as const;

export default function Home() {
  const insets = useSafeAreaInsets();
  const { s, dispatch, allProducts, now } = useStore();
  const [feed, setFeed] = useState<(typeof FEEDS)[number]['id']>('all');
  const showWelcome = s.hydrated && !s.couponClaimed;
  const unread = s.notifications.filter((n) => !n.read).length;

  const flash = allProducts.filter((p) => p.tags.includes('flash'));
  const products = useMemo(
    () => (feed === 'all' ? rankForYou(allProducts, s.interest) : allProducts.filter((p) => p.tags.includes(feed))),
    [feed, allProducts, s.interest],
  );
  // Mercados ordenados por cercanía al cliente, con su tiempo de entrega.
  const loc = s.location;
  const markets = useMemo(
    () => MARKETS.map((m) => ({ m, km: kmToMarket(m.id, loc), eta: estimateDelivery([m.id], loc, now) })).sort((a, b) => (a.km ?? 0) - (b.km ?? 0)),
    [loc, now],
  );
  const bestEta = markets[0]?.eta;

  return (
    <View style={{ flex: 1 }}>
      {/* Cabecera fija con buscador */}
      <View style={[st.top, { paddingTop: insets.top + 8 }]}>
        <View style={st.topRow}>
          <Logo size={30} light />
          <View style={{ flexDirection: 'row', gap: 6 }}>
            <Pressable style={st.iconBtn} onPress={() => router.push('/notifications')} accessibilityLabel={`Notificaciones, ${unread} sin leer`}>
              <Ionicons name="notifications-outline" size={21} color={C.brandInk} />
              {unread > 0 && <View style={st.bellBadge}><Text style={st.bellBadgeText}>{unread > 9 ? '9+' : unread}</Text></View>}
            </Pressable>
            <Pressable style={st.iconBtn} onPress={() => router.push('/orders')} accessibilityLabel="Mis pedidos">
              <Ionicons name="cube-outline" size={21} color={C.brandInk} />
            </Pressable>
            <Pressable style={st.iconBtn} onPress={() => router.push('/favorites')} accessibilityLabel="Favoritos">
              <Ionicons name="heart-outline" size={21} color={C.brandInk} />
            </Pressable>
          </View>
        </View>
        <SearchBar />
        <Pressable style={st.locBar} onPress={() => router.push('/location')} accessibilityLabel="Cambiar ubicación de entrega">
          <Ionicons name="location" size={14} color={C.brandInk} />
          <Text style={st.locText} numberOfLines={1}>
            {loc ? <>Entregar en <Text style={{ fontWeight: '900' }}>{loc.district ?? loc.department}</Text>{bestEta ? ` · ${bestEta.title.toLowerCase()}` : ''}</> : 'Elige tu ubicación para ver cuándo te llega'}
          </Text>
          <Ionicons name="chevron-forward" size={14} color={C.brandInk} />
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={{ paddingBottom: 30 }} showsVerticalScrollIndicator={false} stickyHeaderIndices={[7]}>
        {/* 0. Promesa de valor */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={st.trust}>
          {[
            ['flash', 'Llega en 24 h en Lima'],
            ['bus', '2–4 días a provincias'],
            ['shield-checkmark', 'Tiendas verificadas'],
            ['swap-horizontal', 'Cambios en 7 días'],
          ].map(([i, t]) => (
            <View key={t} style={st.trustItem}>
              <Ionicons name={i as 'flash'} size={14} color={C.brandDeep} />
              <Text style={st.trustText}>{t}</Text>
            </View>
          ))}
        </ScrollView>

        {/* 1. Banner principal */}
        <LinearGradient colors={[C.brand, '#DCEBB0']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={st.hero}>
          <View style={{ flex: 1, gap: 6 }}>
            <Text style={st.heroKicker}>DIRECTO DE LAS TIENDAS A TU CASA</Text>
            <Text style={st.heroTitle}>Precio de fábrica,{'\n'}sin esperar 20 días</Text>
            <Text style={st.heroSub}>Compra directo a comerciantes, talleres e importadores de todo el Perú, sin salir de casa.</Text>
            <Pressable style={st.heroBtn} onPress={() => setFeed('top')}>
              <Text style={st.heroBtnText}>Ver ofertas</Text>
              <Ionicons name="arrow-forward" size={14} color={C.white} />
            </Pressable>
          </View>
          <Text style={{ fontSize: 76 }}>🛍️</Text>
        </LinearGradient>

        {/* 2. Categorías rápidas */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 10, gap: 4, paddingTop: 14 }}>
          {CATEGORIES.filter((c) => allProducts.some((p) => p.category === c.id)).map((c) => (
            <Pressable key={c.id} style={st.cat} onPress={() => router.push({ pathname: '/search', params: { category: c.id } })}>
              <View style={st.catCircle}><Text style={{ fontSize: 26 }}>{c.emoji}</Text></View>
              <Text style={st.catText} numberOfLines={1}>{c.name}</Text>
            </Pressable>
          ))}
        </ScrollView>

        {/* 3. Cupón */}
        {s.couponClaimed && !s.couponUsed ? (
          <View style={st.coupon}>
            <View style={st.couponLeft}><Text style={st.couponAmt}>S/ 20</Text><Text style={st.couponMin}>desde S/ 49</Text></View>
            <View style={{ flex: 1, paddingHorizontal: 12 }}>
              <Text style={{ fontWeight: '800', color: C.text }}>Cupón de bienvenida activo</Text>
              <Text style={{ color: C.sub, fontSize: 12 }}>Se aplica solo en tu primera compra</Text>
            </View>
          </View>
        ) : (
          <View />
        )}

        {/* 4. Ofertas relámpago */}
        <View style={st.flashBox}>
          <View style={st.flashHead}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Ionicons name="flash" size={18} color={C.white} />
              <Text style={st.flashTitle}>Ofertas relámpago</Text>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Ionicons name="time-outline" size={15} color={C.white} />
              <Countdown />
            </View>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, padding: 10 }}>
            {flash.map((p, i) => {
              const left = 12 + ((i * 17) % 60);
              return (
                <Pressable key={p.id} style={{ width: 112 }} onPress={() => router.push(`/product/${p.id}`)}>
                  <ProductImage p={p} size={112} radius={10} />
                  <Text style={st.flashPrice}>{soles(p.price)}</Text>
                  <Text style={st.flashOff}>-{discount(p)}% · {soles(p.oldPrice)}</Text>
                  <View style={st.bar}><View style={[st.barFill, { width: `${100 - left}%` }]} /></View>
                  <Text style={st.barText}>Quedan {left}%</Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>

        {/* 5. Mercados */}
        <View>
          <SectionTitle title={loc ? 'Mercados cerca de ti' : 'Compra por mercado'} icon="📍" action="Ver todos" onAction={() => router.push('/markets')} />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10, paddingHorizontal: 14 }}>
            {markets.map(({ m, km, eta }) => (
              <Pressable key={m.id} style={[st.market, { backgroundColor: m.color }]} onPress={() => router.push({ pathname: '/markets', params: { market: m.id } })}>
                <Text style={{ fontSize: 30 }}>{m.emoji}</Text>
                <Text style={st.marketName}>{m.short}</Text>
                <Text style={st.marketSpec} numberOfLines={2}>{m.specialty}</Text>
                {loc && km !== undefined ? (
                  <Text style={st.marketCount}>{km < 10 ? km.toFixed(1) : Math.round(km)} km · {eta.title.replace('Llega ', '')}</Text>
                ) : (
                  <Text style={st.marketCount}>{m.stores.toLocaleString('es-PE')} tiendas</Text>
                )}
              </Pressable>
            ))}
          </ScrollView>
        </View>

        {/* 6. Mayoristas y vendedores */}
        <View style={{ flexDirection: 'row', gap: 10, paddingHorizontal: 14, paddingTop: 16 }}>
          <Pressable style={[st.promo, { backgroundColor: '#FFF1E6' }]} onPress={() => setFeed('mayoreo')}>
            <Text style={{ fontSize: 24 }}>📦</Text>
            <Text style={st.promoTitle}>Precio por mayor</Text>
            <Text style={st.promoText}>Desde 6 unidades, ideal para revender en provincia</Text>
          </Pressable>
          <Pressable style={[st.promo, { backgroundColor: C.brandSoft2 }]} onPress={() => router.push('/seller/onboarding')}>
            <Text style={{ fontSize: 24 }}>🏪</Text>
            <Text style={st.promoTitle}>Vende en Tomanga</Text>
            <Text style={st.promoText}>0% de comisión tus primeros 3 meses</Text>
          </Pressable>
        </View>

        {/* 7. Filtros del feed (fijos al hacer scroll) */}
        <View style={{ backgroundColor: C.bg, paddingTop: 16, paddingBottom: 10 }}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingHorizontal: 14 }}>
            {FEEDS.map((f) => <Chip key={f.id} label={f.label} active={feed === f.id} onPress={() => setFeed(f.id)} />)}
          </ScrollView>
        </View>

        {/* 8. Feed de productos */}
        <ProductGrid products={products} />
        <Text style={{ textAlign: 'center', color: C.mute, marginTop: 18, fontSize: 12 }}>Llegaste al final · {products.length} productos</Text>
      </ScrollView>

      {/* Cupón de bienvenida (primera visita) */}
      <Modal visible={showWelcome} transparent animationType="fade">
        <View style={st.modalBg}>
          <View style={st.modal}>
            <LinearGradient colors={[C.brand, '#E7F2C6']} style={st.modalTop}>
              <Text style={{ fontSize: 44 }}>🎁</Text>
              <Text style={st.modalKicker}>¡Bienvenido a Tomanga!</Text>
              <Text style={st.modalAmt}>S/ 20</Text>
              <Text style={st.modalSub}>de descuento en tu primera compra desde S/ 49</Text>
            </LinearGradient>
            <View style={{ padding: 18, gap: 10 }}>
              {['Envío gratis desde S/ 79', 'Llega en 24 h en Lima', 'Paga con Yape, Plin o contraentrega'].map((t) => (
                <View key={t} style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
                  <Ionicons name="checkmark-circle" size={18} color={C.brandDark} />
                  <Text style={{ color: C.text }}>{t}</Text>
                </View>
              ))}
              <Button title="Reclamar mi cupón" variant="deal" style={{ marginTop: 6 }} onPress={() => dispatch({ type: 'claimCoupon' })} />
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const st = StyleSheet.create({
  top: { backgroundColor: C.brand, paddingHorizontal: 14, paddingBottom: 12, gap: 10 },
  bellBadge: { position: 'absolute', top: -3, right: -3, minWidth: 18, height: 18, borderRadius: 9, backgroundColor: C.price, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4, borderWidth: 2, borderColor: C.brand },
  bellBadgeText: { color: C.white, fontSize: 10, fontWeight: '900' },
  locBar: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 8 },
  locText: { flex: 1, fontSize: 12.5, color: C.brandInk },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  iconBtn: { width: 38, height: 38, borderRadius: 19, backgroundColor: 'rgba(255,255,255,0.55)', alignItems: 'center', justifyContent: 'center' },
  trust: { gap: 14, paddingHorizontal: 14, paddingVertical: 9, backgroundColor: C.brandSoft },
  trustItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  trustText: { fontSize: 12, color: C.brandDeep, fontWeight: '700' },
  hero: { margin: 14, marginBottom: 0, borderRadius: R.lg, padding: 16, flexDirection: 'row', alignItems: 'center' },
  heroKicker: { fontSize: 10.5, fontWeight: '900', color: C.brandDeep, letterSpacing: 0.6 },
  heroTitle: { fontSize: 21, fontWeight: '900', color: C.brandInk, lineHeight: 25 },
  heroSub: { fontSize: 12, color: C.brandInk, lineHeight: 16 },
  heroBtn: { marginTop: 4, alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: C.brandDeep, paddingHorizontal: 14, paddingVertical: 8, borderRadius: R.pill },
  heroBtnText: { color: C.white, fontWeight: '800', fontSize: 13 },
  cat: { width: 70, alignItems: 'center', gap: 5 },
  catCircle: { width: 56, height: 56, borderRadius: 28, backgroundColor: C.white, alignItems: 'center', justifyContent: 'center', ...shadow },
  catText: { fontSize: 11.5, color: C.text, fontWeight: '600' },
  coupon: { marginHorizontal: 14, marginTop: 14, flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF4EE', borderRadius: R.md, borderWidth: 1, borderColor: '#FFD2BF', borderStyle: 'dashed', overflow: 'hidden' },
  couponLeft: { backgroundColor: C.deal, paddingVertical: 10, paddingHorizontal: 14, alignItems: 'center' },
  couponAmt: { color: C.white, fontWeight: '900', fontSize: 18 },
  couponMin: { color: C.white, fontSize: 10 },
  flashBox: { margin: 14, marginBottom: 0, borderRadius: R.lg, backgroundColor: C.white, overflow: 'hidden' },
  flashHead: { backgroundColor: C.deal, paddingHorizontal: 12, paddingVertical: 10, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  flashTitle: { color: C.white, fontWeight: '900', fontSize: 16 },
  flashPrice: { fontWeight: '900', color: C.price, fontSize: 15, marginTop: 5 },
  flashOff: { fontSize: 10.5, color: C.sub },
  bar: { height: 6, backgroundColor: '#FFE2D6', borderRadius: 3, marginTop: 5, overflow: 'hidden' },
  barFill: { height: 6, backgroundColor: C.deal, borderRadius: 3 },
  barText: { fontSize: 10, color: C.deal, fontWeight: '700', marginTop: 2 },
  market: { width: 128, borderRadius: R.lg, padding: 12, gap: 3 },
  marketName: { fontWeight: '900', color: C.text, fontSize: 15, marginTop: 4 },
  marketSpec: { fontSize: 11.5, color: C.sub, lineHeight: 15 },
  marketCount: { fontSize: 11, fontWeight: '800', color: C.brandDeep, marginTop: 4 },
  promo: { flex: 1, borderRadius: R.lg, padding: 12, gap: 3 },
  promoTitle: { fontWeight: '900', fontSize: 14, color: C.text },
  promoText: { fontSize: 11.5, color: C.sub, lineHeight: 15 },
  modalBg: { flex: 1, backgroundColor: 'rgba(0,0,0,0.55)', alignItems: 'center', justifyContent: 'center', padding: 28 },
  modal: { width: '100%', maxWidth: 360, backgroundColor: C.white, borderRadius: R.xl, overflow: 'hidden' },
  modalTop: { alignItems: 'center', padding: 22, gap: 2 },
  modalKicker: { fontWeight: '800', color: C.brandInk, fontSize: 15, marginTop: 6 },
  modalAmt: { fontSize: 52, fontWeight: '900', color: C.price },
  modalSub: { color: C.brandInk, textAlign: 'center' },
});
