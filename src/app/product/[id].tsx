import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, Modal, Platform, Pressable, ScrollView, type ScrollViewInstance, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ProductGrid, ProductImage } from '../../components/ProductCard';
import { SearchBar } from '../../components/SearchBar';
import { Badge, Button, Countdown, Empty, Header, SectionTitle, Stars, Stepper } from '../../components/ui';
import { getMarket } from '../../data/catalog';
import { FREE_SHIPPING_FROM, SHIP_METHODS } from '../../data/peru';
import { estimateDelivery, isLimaDept } from '../../lib/delivery';
import { DWELL_MIN_SECS, DWELL_SUGGEST_SECS, similarTo } from '../../lib/foryou';
import { useStore } from '../../lib/store';
import { C, R } from '../../lib/theme';
import { compact, discount, minQty, nowMs, nextTier, saleType, soles, tierRange, unitPrice, units, wholesaleTiers } from '../../lib/utils';

const REVIEWS = [
  { name: 'Milagros R.', city: 'Arequipa', stars: 5, text: 'Llegó en 2 días a la agencia Shalom. La tela es gruesa, mucho mejor que lo que pedí antes del extranjero.' },
  { name: 'Jorge Q.', city: 'Lima - SJL', stars: 5, text: 'Pedí en la mañana y llegó en la tarde. Compré por docena para mi tienda, buen precio.' },
  { name: 'Rosa M.', city: 'Huancayo', stars: 4, text: 'Talla exacta, llegó bien empacado y a tiempo.' },
];

export default function ProductScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { s, dispatch, product, allProducts, storeOf, now } = useStore();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const p = product(id);
  const [color, setColor] = useState<string | undefined>();
  const [size, setSize] = useState<string | undefined>();
  const [qty, setQty] = useState(() => (p ? minQty(p) : 1));
  const [sheet, setSheet] = useState<null | 'cart' | 'buy'>(null);
  // Lógica tipo TikTok: cuánto tiempo mira este producto.
  const [suggest, setSuggest] = useState(false);
  const pill = useState(() => new Animated.Value(0))[0];
  const scrollRef = useRef<ScrollViewInstance>(null);
  const [relatedY, setRelatedY] = useState(0);
  const [toast, setToast] = useState('');

  const pid = p?.id;
  useEffect(() => { if (pid) dispatch({ type: 'viewed', productId: pid }); }, [pid, dispatch]);
  const category = p?.category;
  useFocusEffect(useCallback(() => {
    if (!category) return;
    const start = nowMs();
    const t = setTimeout(() => {
      setSuggest(true);
      Animated.spring(pill, { toValue: 1, useNativeDriver: Platform.OS !== 'web' }).start();
    }, DWELL_SUGGEST_SECS * 1000);
    return () => {
      clearTimeout(t);
      const secs = Math.round((nowMs() - start) / 1000);
      if (secs >= DWELL_MIN_SECS) dispatch({ type: 'dwell', category, secs });
    };
  }, [category, dispatch, pill]));
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(''), 1800); return () => clearTimeout(t); }, [toast]);

  if (!p) return (<View style={{ flex: 1 }}><Header title="Producto" /><Empty icon="alert-circle-outline" title="No encontrado" text="Este producto ya no está disponible." /></View>);

  const store = storeOf(p.store);
  const market = store ? getMarket(store.market) : null;
  const imgW = Math.min(width, 520);
  const fav = s.favorites.includes(p.id);
  const loc = s.location;
  const eta = estimateDelivery(store ? [store.market] : ['gamarra'], loc, now);
  const isLima = !loc || isLimaDept(loc.department);
  const shipWith = SHIP_METHODS.find((m) => m.id === (isLima ? (eta.minDays === 0 ? 'express' : 'standard') : 'agency'))!;
  const sale = saleType(p);
  const wTiers = wholesaleTiers(p);
  const wMin = wTiers[0]?.min ?? Infinity; // desde cuántas unidades es "por mayor"
  const isWholesale = sale === 'mayor' || qty >= wMin;
  const minimum = minQty(p);
  const unit = unitPrice(p, qty);
  const nt = nextTier(p, qty);
  const retail = p.tiers[0].price;
  const needsVariant = (p.colors && !color) || (p.sizes && !size);
  const related = similarTo(p, allProducts, s.interest).slice(0, 8);

  const confirm = () => {
    if (needsVariant) return;
    dispatch({ type: 'add', productId: p.id, qty, color, size, unit: p.price });
    if (sheet === 'buy') { setSheet(null); router.push('/checkout'); }
    else { setSheet(null); setToast('¡Agregado al carrito!'); }
  };

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <Header
        middle={<SearchBar compact />}
        right={
          <View style={{ flexDirection: 'row', gap: 4 }}>
            <Pressable hitSlop={8} onPress={() => dispatch({ type: 'fav', productId: p.id })} style={st.hBtn} accessibilityLabel="Favorito">
              <Ionicons name={fav ? 'heart' : 'heart-outline'} size={22} color={fav ? C.price : C.text} />
            </Pressable>
            <Pressable hitSlop={8} onPress={() => router.push('/cart')} style={st.hBtn} accessibilityLabel="Carrito">
              <Ionicons name="cart-outline" size={22} color={C.text} />
            </Pressable>
          </View>
        }
      />
      <ScrollView ref={scrollRef} contentContainerStyle={{ paddingBottom: 100 }}>
        <ProductImage p={p} size={imgW} />

        {/* Precio */}
        <View style={[st.block, { marginTop: 0, borderTopLeftRadius: 0, borderTopRightRadius: 0 }]}>
          {p.live?.deal === 'rebaja' && (
            <View style={[st.flashRow, { backgroundColor: C.brandDeep }]}>
              <Text style={st.flashLabel}>📉 Rebaja de hoy: -10 %</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Text style={{ color: C.white, fontSize: 12 }}>Termina en</Text>
                <Countdown />
              </View>
            </View>
          )}
          {p.tags.includes('flash') && (
            <View style={st.flashRow}>
              <Text style={st.flashLabel}><Ionicons name="flash" size={13} /> Oferta relámpago</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Text style={{ color: C.white, fontSize: 12 }}>Termina en</Text>
                <Countdown />
              </View>
            </View>
          )}
          <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8, flexWrap: 'wrap' }}>
            <Text style={st.price}>{soles(p.price)}</Text>
            {sale === 'mayor' && <Text style={st.perUnit}>c/u</Text>}
            <Text style={st.old}>{soles(p.oldPrice)}</Text>
            <Badge text={`-${discount(p)}%`} color={C.price} />
          </View>
          {sale === 'ambos' && (
            <Text style={st.priceHint}>Por mayor desde <Text style={{ fontWeight: '900' }}>{soles(wTiers[wTiers.length - 1].price)} c/u</Text> · desde {units(wMin)}</Text>
          )}
          {sale === 'mayor' && (
            <Text style={st.priceHint}>Precio por unidad al comprar por mayor · pedido mínimo {units(minimum)}</Text>
          )}
          <Text style={st.title}>{p.title}</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 6 }}>
            <Stars value={p.rating} />
            <Text style={st.meta}>{p.rating} ({compact(p.reviews)}) · {compact(p.sold)} vendidos</Text>
          </View>
          <View style={{ flexDirection: 'row', gap: 6, marginTop: 8, flexWrap: 'wrap' }}>
            {p.tags.includes('peru') && <Badge text="HECHO EN PERÚ" flag color="#FFF1E6" fg={C.deal} />}
            {p.tags.includes('top') && <Badge text="MÁS VENDIDO" color={C.gold} fg={C.text} />}
            {p.tags.includes('express') && <Badge text="⚡ LLEGA HOY EN LIMA" color={C.brandSoft2} fg={C.brandDeep} />}
          </View>
        </View>

        {/* Cómo comprar: por menor, por mayor o ambos (lo define la tienda al publicar) */}
        <View style={st.block}>
          {sale === 'ambos' ? (
            <>
              <Text style={st.h}>¿Cómo quieres comprar?</Text>
              <ModeCard
                on={!isWholesale}
                title="Por unidad"
                sub="Lleva desde 1 unidad"
                price={soles(retail)}
                onPress={() => setQty(1)}
              />
              <ModeCard
                on={isWholesale}
                title="Por mayor"
                sub={`Mínimo ${units(wMin)}${p.colors || p.sizes ? ' · mezcla colores y tallas' : ''}`}
                price={`desde ${soles(wTiers[wTiers.length - 1].price)}`}
                onPress={() => { if (!isWholesale) setQty(wMin); }}
              />
            </>
          ) : sale === 'mayor' ? (
            <View style={st.onlyWholesale}>
              <Text style={{ fontSize: 22 }}>📦</Text>
              <View style={{ flex: 1 }}>
                <Text style={{ fontWeight: '900', color: C.brandInk }}>Esta tienda vende solo por mayor</Text>
                <Text style={st.meta}>Pedido mínimo {units(minimum)}.{p.colors || p.sizes ? ' Puedes mezclar colores y tallas.' : ''}</Text>
              </View>
            </View>
          ) : (
            <Text style={st.h}>Cantidad</Text>
          )}

          {/* Tabla de precios por cantidad (cada fila se puede tocar) */}
          {isWholesale && wTiers.length > 1 && (
            <View style={st.table}>
              <Text style={st.tableHead}>Mientras más llevas, menos pagas por unidad</Text>
              {wTiers.map((t) => {
                const i = p.tiers.indexOf(t);
                const on = unit === t.price;
                const save = Math.round((1 - t.price / retail) * 100);
                return (
                  <Pressable key={t.min} onPress={() => setQty(t.min)} style={[st.row, on && st.rowOn]} accessibilityRole="radio" accessibilityState={{ checked: on }}>
                    <Ionicons name={on ? 'radio-button-on' : 'radio-button-off'} size={18} color={on ? C.brandDeep : C.mute} />
                    <Text style={[st.rowQty, on && { fontWeight: '900' }]}>{tierRange(p, i)}</Text>
                    {sale === 'ambos' && save > 0 && <Text style={st.rowSave}>-{save}%</Text>}
                    <Text style={st.rowPrice}>{soles(t.price)} <Text style={st.cu}>c/u</Text></Text>
                  </Pressable>
                );
              })}
            </View>
          )}

          {/* Lo que te llevas: sin sorpresas */}
          <View style={st.qtyRow}>
            <View style={{ flex: 1 }}>
              <Text style={st.qtyMain}>{units(qty)} × {soles(unit)}</Text>
              <Text style={st.qtyTotal}>Total: <Text style={{ color: C.price }}>{soles(unit * qty)}</Text></Text>
            </View>
            <Stepper value={qty} min={minimum} onChange={setQty} />
          </View>
          {nt && (sale !== 'ambos' || isWholesale) && (
            <Text style={st.nextHint}>Lleva {nt.min - qty} más y pagas {soles(nt.price)} c/u</Text>
          )}
          {sale === 'ambos' && !isWholesale && (
            <Text style={st.note}>Al llevar {units(wMin)} o más, el precio baja solo a {soles(wTiers[0].price)} c/u.</Text>
          )}
        </View>

        {/* Envío: depende de dónde está la tienda y dónde estás tú */}
        <View style={st.block}>
          <Pressable style={st.shipHead} onPress={() => router.push('/location')}>
            <Ionicons name="location-outline" size={18} color={C.text} />
            <Text style={{ flex: 1, color: C.text }} numberOfLines={1}>
              {loc ? <>Enviar a <Text style={{ fontWeight: '900' }}>{loc.district ? `${loc.district}, ` : ''}{loc.department}</Text></> : <Text style={{ fontWeight: '900' }}>¿Dónde lo recibes?</Text>}
            </Text>
            <Text style={st.link}>{loc ? 'Cambiar' : 'Elegir'}</Text>
          </Pressable>
          <View style={[st.eta, eta.fast && { backgroundColor: C.brandSoft2 }]}>
            <Ionicons name={eta.fast ? 'flash' : 'bus'} size={20} color={C.brandDeep} />
            <View style={{ flex: 1 }}>
              <Text style={st.etaMain}>{eta.title} <Text style={{ fontWeight: '600', fontSize: 12.5 }}>· {eta.dates}</Text></Text>
              <Text style={st.meta}>{eta.reason}</Text>
              <Text style={st.meta}>{shipWith.name} · {soles(shipWith.cost)}{isLima ? ` · Gratis desde ${soles(FREE_SHIPPING_FROM)}` : ''}</Text>
            </View>
          </View>
          <View style={{ flexDirection: 'row', gap: 14, marginTop: 10 }}>
            {['Cambios en 7 días', 'Reembolso si no llega', 'Pago seguro'].map((x) => (
              <Text key={x} style={st.guar}><Ionicons name="shield-checkmark" size={11} color={C.brandDark} /> {x}</Text>
            ))}
          </View>
        </View>

        {/* Tienda + ubicación física */}
        {store && market && (
          <Pressable style={st.block} onPress={() => router.push(`/store/${store.id}`)}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <View style={[st.storeLogo, { backgroundColor: store.color }]}><Text style={{ fontSize: 22 }}>{store.logo}</Text></View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontWeight: '900', color: C.text }}>{store.name} {store.verified && <Ionicons name="checkmark-circle" size={14} color={C.blue} />}</Text>
                <Text style={st.meta}>⭐ {store.rating} · {compact(store.sales)} ventas · Desde {store.since}</Text>
              </View>
              <Text style={st.link}>Ver tienda ›</Text>
            </View>
            <View style={st.loc}>
              <Ionicons name="navigate" size={15} color={C.brandDeep} />
              <Text style={{ flex: 1, fontSize: 12.5, color: C.text }}>
                <Text style={{ fontWeight: '800' }}>{market.short}</Text> · {store.gallery} · <Text style={{ fontWeight: '800', color: C.deal }}>{store.level}</Text> · Stand {store.stand}
              </Text>
            </View>
          </Pressable>
        )}

        {/* Descripción */}
        <View style={st.block}>
          <Text style={st.h}>Detalles</Text>
          <Text style={{ color: C.text, lineHeight: 20 }}>{p.description}</Text>
          <Text style={[st.meta, { marginTop: 8 }]}>Stock: {p.stock} unidades</Text>
        </View>

        {/* Opiniones */}
        <View style={st.block}>
          <Text style={st.h}>Opiniones ({compact(p.reviews)})</Text>
          {REVIEWS.map((r) => (
            <View key={r.name} style={st.review}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <Text style={{ fontWeight: '800', color: C.text }}>{r.name} <Text style={st.meta}>· {r.city}</Text></Text>
                <Stars value={r.stars} size={11} />
              </View>
              <Text style={{ color: C.text, marginTop: 4, lineHeight: 19 }}>{r.text}</Text>
            </View>
          ))}
        </View>

        <View onLayout={(e) => setRelatedY(e.nativeEvent.layout.y)}>
          <SectionTitle title="✨ Más como este, para ti" />
          <ProductGrid products={related} />
        </View>
      </ScrollView>

      {/* Se quedó mirando: le ofrecemos más de lo mismo (como TikTok) */}
      {suggest && (
        <Animated.View style={[st.pill, { opacity: pill, transform: [{ translateY: pill.interpolate({ inputRange: [0, 1], outputRange: [30, 0] }) }] }]}>
          <Pressable
            style={st.pillBtn}
            onPress={() => { scrollRef.current?.scrollTo({ y: relatedY - 10, animated: true }); setSuggest(false); }}
          >
            <Text style={{ color: C.white, fontWeight: '800' }}>👀 ¿Te gusta? Mira más como este</Text>
            <Ionicons name="arrow-down" size={16} color={C.white} />
          </Pressable>
          <Pressable onPress={() => setSuggest(false)} hitSlop={10} style={{ paddingHorizontal: 6 }}><Ionicons name="close" size={16} color={C.white} /></Pressable>
        </Animated.View>
      )}

      {/* Barra de compra */}
      <View style={[st.bottom, { paddingBottom: Math.max(insets.bottom, 10) }]}>
        <Pressable style={st.bIcon} onPress={() => store && router.push(`/store/${store.id}`)}>
          <Ionicons name="storefront-outline" size={22} color={C.text} /><Text style={st.bIconText}>Tienda</Text>
        </Pressable>
        <Button title="Al carrito" variant="brand" style={{ flex: 1 }} onPress={() => setSheet('cart')} />
        <Button title="Comprar" variant="deal" style={{ flex: 1 }} onPress={() => setSheet('buy')} />
      </View>

      {!!toast && <View style={st.toast}><Ionicons name="checkmark-circle" size={18} color={C.white} /><Text style={{ color: C.white, fontWeight: '700' }}>{toast}</Text></View>}

      {/* Selector de variantes */}
      <Modal visible={!!sheet} transparent animationType="slide" onRequestClose={() => setSheet(null)}>
        <Pressable style={st.sheetBg} onPress={() => setSheet(null)} />
        <View style={[st.sheet, { paddingBottom: Math.max(insets.bottom, 16) }]}>
          <View style={{ flexDirection: 'row', gap: 12 }}>
            <ProductImage p={p} size={90} radius={10} />
            <View style={{ flex: 1, justifyContent: 'flex-end' }}>
              <Text style={st.price}>{soles(unit)} <Text style={st.cu}>c/u</Text></Text>
              <View style={{ alignSelf: 'flex-start', marginTop: 2 }}>
                <Badge text={isWholesale ? '📦 PRECIO POR MAYOR' : 'PRECIO POR UNIDAD'} color={isWholesale ? C.brandSoft2 : C.bg} fg={isWholesale ? C.brandDeep : C.sub} />
              </View>
            </View>
            <Pressable onPress={() => setSheet(null)} hitSlop={10}><Ionicons name="close" size={24} color={C.sub} /></Pressable>
          </View>
          {p.colors && (
            <>
              <Text style={st.optTitle}>Color</Text>
              <View style={st.opts}>{p.colors.map((c) => <Pressable key={c} onPress={() => setColor(c)} style={[st.opt, color === c && st.optOn]}><Text style={[st.optText, color === c && st.optTextOn]}>{c}</Text></Pressable>)}</View>
            </>
          )}
          {p.sizes && (
            <>
              <Text style={st.optTitle}>Talla</Text>
              <View style={st.opts}>{p.sizes.map((z) => <Pressable key={z} onPress={() => setSize(z)} style={[st.opt, { minWidth: 48, alignItems: 'center' }, size === z && st.optOn]}><Text style={[st.optText, size === z && st.optTextOn]}>{z}</Text></Pressable>)}</View>
            </>
          )}
          {sale === 'ambos' && (
            <>
              <Text style={st.optTitle}>Tipo de compra</Text>
              <View style={st.seg}>
                <Pressable style={[st.segBtn, !isWholesale && st.segOn]} onPress={() => setQty(1)}>
                  <Text style={[st.segText, !isWholesale && st.segTextOn]}>Por unidad · {soles(retail)}</Text>
                </Pressable>
                <Pressable style={[st.segBtn, isWholesale && st.segOn]} onPress={() => { if (!isWholesale) setQty(wMin); }}>
                  <Text style={[st.segText, isWholesale && st.segTextOn]}>Por mayor · {wMin}+ und</Text>
                </Pressable>
              </View>
            </>
          )}
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 16 }}>
            <View>
              <Text style={[st.optTitle, { marginTop: 0, marginBottom: 2 }]}>Cantidad</Text>
              <Text style={st.meta}>{units(qty)} × {soles(unit)}{sale === 'mayor' ? ` · mínimo ${minimum}` : ''}</Text>
            </View>
            <Stepper value={qty} min={minimum} onChange={setQty} />
          </View>
          {nt && isWholesale && <Text style={[st.nextHint, { marginTop: 8 }]}>Lleva {nt.min - qty} más y pagas {soles(nt.price)} c/u</Text>}
          <Button
            title={needsVariant ? 'Elige color y talla' : `${sheet === 'buy' ? 'Comprar' : 'Agregar'} ${units(qty)} · ${soles(unit * qty)}`}
            variant={sheet === 'buy' ? 'deal' : 'primary'}
            disabled={!!needsVariant}
            style={{ marginTop: 18 }}
            onPress={confirm}
          />
        </View>
      </Modal>

    </View>
  );
}

function ModeCard({ on, title, sub, price, onPress }: { on: boolean; title: string; sub: string; price: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={[st.mode, on && st.modeOn]} accessibilityRole="radio" accessibilityState={{ checked: on }}>
      <Ionicons name={on ? 'radio-button-on' : 'radio-button-off'} size={22} color={on ? C.brandDeep : C.mute} />
      <View style={{ flex: 1 }}>
        <Text style={[st.modeTitle, on && { color: C.brandInk }]}>{title}</Text>
        <Text style={st.meta}>{sub}</Text>
      </View>
      <View style={{ alignItems: 'flex-end' }}>
        <Text style={st.modePrice}>{price}</Text>
        <Text style={st.cu}>por unidad</Text>
      </View>
    </Pressable>
  );
}

const st = StyleSheet.create({
  hBtn: { width: 38, height: 38, borderRadius: 19, backgroundColor: 'rgba(255,255,255,0.85)', alignItems: 'center', justifyContent: 'center' },
  block: { backgroundColor: C.white, marginTop: 10, padding: 14, borderRadius: R.lg },
  flashRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: C.deal, marginHorizontal: -14, marginTop: -14, marginBottom: 12, paddingHorizontal: 14, paddingVertical: 8 },
  flashLabel: { color: C.white, fontWeight: '900' },
  price: { fontSize: 26, fontWeight: '900', color: C.price },
  old: { fontSize: 14, color: C.mute, textDecorationLine: 'line-through' },
  title: { fontSize: 16, color: C.text, marginTop: 6, lineHeight: 22 },
  meta: { fontSize: 12, color: C.sub },
  h: { fontWeight: '900', fontSize: 15, color: C.text, marginBottom: 10 },
  perUnit: { fontSize: 13, color: C.price, fontWeight: '700', marginLeft: -4 },
  priceHint: { fontSize: 12.5, color: C.brandDeep, marginTop: 4 },
  mode: { flexDirection: 'row', alignItems: 'center', gap: 10, borderWidth: 1.5, borderColor: C.border, borderRadius: R.md, padding: 12, marginBottom: 8 },
  modeOn: { borderColor: C.brandDeep, backgroundColor: C.brandSoft },
  modeTitle: { fontWeight: '900', fontSize: 15, color: C.text },
  modePrice: { fontWeight: '900', fontSize: 15, color: C.price },
  cu: { fontSize: 11, color: C.sub, fontWeight: '600' },
  onlyWholesale: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: C.brandSoft, borderRadius: R.md, padding: 12, marginBottom: 8 },
  table: { backgroundColor: C.bg, borderRadius: R.md, paddingHorizontal: 10, paddingVertical: 6, marginBottom: 4 },
  tableHead: { fontSize: 12, color: C.sub, fontWeight: '700', paddingVertical: 4 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 9, paddingHorizontal: 6, borderRadius: R.sm },
  rowOn: { backgroundColor: C.white },
  rowQty: { flex: 1, color: C.text, fontSize: 13.5 },
  rowSave: { fontSize: 11, fontWeight: '800', color: C.deal, backgroundColor: '#FFF1E6', paddingHorizontal: 5, paddingVertical: 1, borderRadius: 4, overflow: 'hidden' },
  rowPrice: { fontWeight: '900', color: C.price, fontSize: 14 },
  qtyRow: { flexDirection: 'row', alignItems: 'center', gap: 10, borderTopWidth: 1, borderTopColor: C.border, marginTop: 6, paddingTop: 12 },
  qtyMain: { fontSize: 13, color: C.sub },
  qtyTotal: { fontSize: 16, fontWeight: '900', color: C.text, marginTop: 1 },
  nextHint: { fontSize: 12, color: C.deal, fontWeight: '700', marginTop: 6 },
  seg: { flexDirection: 'row', backgroundColor: C.bg, borderRadius: R.md, padding: 3, gap: 3 },
  segBtn: { flex: 1, alignItems: 'center', paddingVertical: 9, borderRadius: R.sm },
  segOn: { backgroundColor: C.white, borderWidth: 1.5, borderColor: C.brandDeep },
  segText: { fontSize: 12.5, color: C.sub, fontWeight: '700' },
  segTextOn: { color: C.brandDeep, fontWeight: '900' },
  note: { fontSize: 11.5, color: C.sub, marginTop: 8 },
  shipHead: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  link: { color: C.brandDeep, fontWeight: '800', fontSize: 12.5 },
  eta: { flexDirection: 'row', gap: 10, alignItems: 'center', backgroundColor: C.brandSoft, borderRadius: R.md, padding: 10, marginTop: 10 },
  etaMain: { fontWeight: '900', color: C.brandInk },
  guar: { fontSize: 11, color: C.sub },
  storeLogo: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  loc: { flexDirection: 'row', gap: 8, alignItems: 'center', backgroundColor: C.bg, borderRadius: R.md, padding: 10, marginTop: 10 },
  review: { borderTopWidth: 1, borderTopColor: C.border, paddingVertical: 10 },
  bottom: { position: 'absolute', left: 0, right: 0, bottom: 0, flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: C.white, paddingHorizontal: 10, paddingTop: 10, borderTopWidth: 1, borderTopColor: C.border },
  bIcon: { alignItems: 'center', width: 46 },
  bIconText: { fontSize: 10, color: C.text },
  pill: { position: 'absolute', bottom: 90, alignSelf: 'center', flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(31,51,8,0.94)', borderRadius: R.pill, paddingLeft: 4, paddingRight: 8 },
  pillBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 10, paddingHorizontal: 12 },
  toast: { position: 'absolute', alignSelf: 'center', top: '45%', backgroundColor: 'rgba(0,0,0,0.8)', paddingHorizontal: 18, paddingVertical: 12, borderRadius: R.md, flexDirection: 'row', gap: 8, alignItems: 'center' },
  sheetBg: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)' },
  sheet: { backgroundColor: C.white, borderTopLeftRadius: 22, borderTopRightRadius: 22, padding: 16, width: '100%', maxWidth: 520, alignSelf: 'center' },
  optTitle: { fontWeight: '800', color: C.text, marginTop: 14, marginBottom: 8 },
  opts: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  opt: { borderWidth: 1.5, borderColor: C.border, borderRadius: R.sm, paddingHorizontal: 12, paddingVertical: 7, backgroundColor: C.white },
  optOn: { borderColor: C.brandDeep, backgroundColor: C.brandSoft },
  optText: { color: C.text, fontSize: 13 },
  optTextOn: { color: C.brandDeep, fontWeight: '800' },
});
