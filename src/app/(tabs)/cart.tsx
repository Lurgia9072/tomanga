import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ProductGrid, ProductImage } from '../../components/ProductCard';
import { Button, Empty, SectionTitle, Stepper } from '../../components/ui';
import { FREE_SHIPPING_FROM } from '../../data/peru';
import { useCartTotals, useStore, type CartLine } from '../../lib/store';
import { C, R } from '../../lib/theme';
import { minQty, nextTier, saleType, soles, unitPrice } from '../../lib/utils';

export default function Cart() {
  const insets = useSafeAreaInsets();
  const { s, dispatch, product, allProducts, storeOf } = useStore();
  const t = useCartTotals();
  const allSelected = s.cart.length > 0 && s.cart.every((l) => l.selected);
  const missing = Math.max(0, FREE_SHIPPING_FROM - t.subtotal);
  // Productos "solo por mayor" que aún no llegan al pedido mínimo (sumando colores y tallas).
  const belowMin = Object.entries(t.qtyByProduct).filter(([id, q]) => { const p = product(id); return p && q < minQty(p); });

  // Agrupa por tienda: así el cliente entiende que cada tienda despacha por separado.
  const groups = s.cart.reduce<Record<string, CartLine[]>>((acc, l) => {
    const p = product(l.productId);
    if (!p) return acc;
    (acc[p.store] ??= []).push(l);
    return acc;
  }, {});

  return (
    <View style={{ flex: 1 }}>
      <View style={[st.head, { paddingTop: insets.top + 10 }]}>
        <Text style={st.title}>Carrito ({t.count || s.cart.length})</Text>
        {s.address && (
          <Text style={st.addr} numberOfLines={1}><Ionicons name="location-outline" size={12} /> {s.address.district}, {s.address.department}</Text>
        )}
      </View>

      {s.cart.length === 0 ? (
        <ScrollView>
          <Empty icon="cart-outline" title="Tu carrito está vacío" text="Agrega productos de Gamarra, Mesa Redonda y más. Llegan en 24 h en Lima." action="Empezar a comprar" onAction={() => router.push('/')} />
          <SectionTitle title="Te puede gustar" />
          <ProductGrid products={allProducts.slice(0, 6)} />
        </ScrollView>
      ) : (
        <>
          <ScrollView contentContainerStyle={{ paddingBottom: 20 }}>
            {/* Barra de envío gratis: incentiva subir el ticket */}
            <View style={st.ship}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Ionicons name={missing === 0 ? 'checkmark-circle' : 'car-outline'} size={18} color={C.brandDeep} />
                <Text style={st.shipText}>
                  {missing === 0 ? '¡Tienes envío GRATIS en Lima!' : <>Agrega <Text style={{ color: C.price }}>{soles(missing)}</Text> y el envío es GRATIS</>}
                </Text>
              </View>
              <View style={st.bar}><View style={[st.barFill, { width: `${Math.min(100, (t.subtotal / FREE_SHIPPING_FROM) * 100)}%` }]} /></View>
            </View>

            {Object.entries(groups).map(([storeId, lines]) => {
              const store = storeOf(storeId);
              return (
                <View key={storeId} style={st.group}>
                  <Pressable style={st.groupHead} onPress={() => router.push(`/store/${storeId}`)}>
                    <Ionicons name="storefront-outline" size={16} color={C.text} />
                    <Text style={st.groupName}>{store?.name ?? 'Mi tienda'}</Text>
                    <Text style={st.groupLoc} numberOfLines={1}>{store ? `${store.level} · Stand ${store.stand}` : ''}</Text>
                    <Ionicons name="chevron-forward" size={14} color={C.sub} />
                  </Pressable>
                  {lines.map((l) => {
                    const p = product(l.productId)!;
                    const totalQty = t.qtyByProduct[p.id] ?? l.qty;
                    const unit = unitPrice(p, totalQty);
                    const nt = nextTier(p, totalQty);
                    return (
                      <View key={l.key} style={st.line}>
                        <Pressable hitSlop={10} onPress={() => dispatch({ type: 'toggleSelect', key: l.key })} accessibilityRole="checkbox" accessibilityState={{ checked: l.selected }}>
                          <Ionicons name={l.selected ? 'checkmark-circle' : 'ellipse-outline'} size={22} color={l.selected ? C.brandDeep : C.mute} />
                        </Pressable>
                        <Pressable onPress={() => router.push(`/product/${p.id}`)}>
                          <ProductImage p={p} size={86} radius={10} />
                        </Pressable>
                        <View style={{ flex: 1, gap: 4 }}>
                          <Text numberOfLines={2} style={{ fontSize: 13, color: C.text }}>{p.title}</Text>
                          {(l.color || l.size) && (
                            <Text style={st.variant}>{[l.color, l.size && `Talla ${l.size}`].filter(Boolean).join(' · ')}</Text>
                          )}
                          {l.addedUnit !== undefined && Math.abs(p.price - l.addedUnit) >= 0.05 && (
                            <Text style={[st.change, p.price < l.addedUnit ? st.down : st.up]}>
                              {p.price < l.addedUnit ? `📉 Bajó ${soles(l.addedUnit - p.price)} desde que lo agregaste` : `⏰ Terminó la oferta: subió ${soles(p.price - l.addedUnit)}`}
                            </Text>
                          )}
                          {p.live?.deal && p.live.endsAt && (
                            <Text style={st.ends}>⏳ {p.live.deal === 'flash' ? 'Oferta relámpago' : 'Rebaja de hoy'}: termina a medianoche</Text>
                          )}
                          {totalQty < minQty(p) && l.selected ? (
                            <Text style={st.minWarn}>Pedido mínimo {minQty(p)} und · faltan {minQty(p) - totalQty}{p.colors || p.sizes ? ' (puedes mezclar colores y tallas)' : ''}</Text>
                          ) : (unit < p.tiers[0].price || (saleType(p) === 'mayor' && l.selected)) && <Text style={st.tierOk}>✓ Precio por mayor aplicado</Text>}
                          {nt && l.selected && totalQty >= minQty(p) && (
                            <Text style={st.tierHint}>{saleType(p) === 'ambos' && totalQty < nt.min && nt === p.tiers[1] ? `Precio por mayor: lleva ${nt.min - totalQty} más y paga ${soles(nt.price)} c/u` : `Lleva ${nt.min - totalQty} más y paga ${soles(nt.price)} c/u`}</Text>
                          )}
                          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                            <Text style={st.price}>{soles(unit)}</Text>
                            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                              <Pressable hitSlop={8} onPress={() => dispatch({ type: 'remove', key: l.key })} accessibilityLabel="Eliminar">
                                <Ionicons name="trash-outline" size={18} color={C.sub} />
                              </Pressable>
                              <Stepper value={l.qty} onChange={(q) => dispatch({ type: 'qty', key: l.key, qty: q })} />
                            </View>
                          </View>
                        </View>
                      </View>
                    );
                  })}
                </View>
              );
            })}
          </ScrollView>

          <View style={st.bottom}>
            <Pressable style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }} onPress={() => dispatch({ type: 'selectAll', value: !allSelected })}>
              <Ionicons name={allSelected ? 'checkmark-circle' : 'ellipse-outline'} size={22} color={allSelected ? C.brandDeep : C.mute} />
              <Text style={{ color: C.text, fontSize: 13 }}>Todo</Text>
            </Pressable>
            <View style={{ flex: 1, alignItems: 'flex-end', paddingRight: 10 }}>
              <Text style={st.total}>{soles(Math.max(0, t.subtotal - t.coupon))}</Text>
              {t.saved > 0 && <Text style={st.saved}>Ahorras {soles(t.saved + t.coupon)}</Text>}
            </View>
            <Button title={belowMin.length ? 'Completa el mínimo' : `Pagar (${t.count})`} variant="deal" disabled={t.count === 0 || belowMin.length > 0} onPress={() => router.push('/checkout')} style={{ paddingHorizontal: 22 }} />
          </View>
        </>
      )}
    </View>
  );
}

const st = StyleSheet.create({
  head: { backgroundColor: C.white, paddingHorizontal: 16, paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: C.border },
  title: { fontSize: 20, fontWeight: '900', color: C.text },
  addr: { fontSize: 12, color: C.sub, marginTop: 2 },
  ship: { backgroundColor: C.brandSoft, margin: 12, borderRadius: R.md, padding: 12, gap: 8 },
  shipText: { fontWeight: '700', color: C.brandInk, fontSize: 13, flexShrink: 1 },
  bar: { height: 6, borderRadius: 3, backgroundColor: C.white, overflow: 'hidden' },
  barFill: { height: 6, backgroundColor: C.brandDark, borderRadius: 3 },
  group: { backgroundColor: C.white, marginHorizontal: 12, marginBottom: 12, borderRadius: R.lg, padding: 12, gap: 12 },
  groupHead: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  groupName: { fontWeight: '900', color: C.text },
  groupLoc: { flex: 1, fontSize: 11.5, color: C.sub },
  line: { flexDirection: 'row', gap: 10, alignItems: 'center' },
  variant: { fontSize: 11.5, color: C.sub, backgroundColor: C.bg, alignSelf: 'flex-start', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 },
  tierOk: { fontSize: 11, color: C.brandDeep, fontWeight: '800' },
  change: { fontSize: 11, fontWeight: '800', alignSelf: 'flex-start', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4, overflow: 'hidden' },
  down: { color: C.brandDeep, backgroundColor: C.brandSoft2 },
  up: { color: C.price, backgroundColor: '#FFE9E4' },
  ends: { fontSize: 11, color: C.deal, fontWeight: '700' },
  minWarn: { fontSize: 11, color: C.price, fontWeight: '800' },
  tierHint: { fontSize: 11, color: C.deal, fontWeight: '700' },
  price: { color: C.price, fontWeight: '900', fontSize: 16 },
  bottom: { flexDirection: 'row', alignItems: 'center', backgroundColor: C.white, paddingHorizontal: 14, paddingVertical: 10, borderTopWidth: 1, borderTopColor: C.border },
  total: { fontSize: 19, fontWeight: '900', color: C.price },
  saved: { fontSize: 11, color: C.deal, fontWeight: '700' },
});
