import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { type Product } from '../data/catalog';
import { useStore } from '../lib/store';
import { C, R } from '../lib/theme';
import { PeFlag } from './ui';
import { compact, discount, saleType, soles, wholesaleTiers } from '../lib/utils';

export function ProductImage({ p, size, radius = 0 }: { p: Product; size: number; radius?: number }) {
  return (
    <View style={{ width: size, height: size, backgroundColor: p.bg, borderRadius: radius, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
      <Text style={{ fontSize: size * 0.48 }}>{p.emoji}</Text>
    </View>
  );
}

export function ProductCard({ p, width }: { p: Product; width: number }) {
  const { s, dispatch, storeOf } = useStore();
  const store = storeOf(p.store);
  const fav = s.favorites.includes(p.id);
  const sale = saleType(p);
  const wt = wholesaleTiers(p);
  const best = wt[wt.length - 1];

  return (
    <Pressable
      onPress={() => router.push(`/product/${p.id}`)}
      style={({ pressed }) => [st.card, { width, opacity: pressed ? 0.9 : 1 }]}
      accessibilityLabel={`${p.title}, ${soles(p.price)}`}
    >
      <View>
        <ProductImage p={p} size={width} />
        {p.tags.includes('flash') && (
          <View style={st.flash}><Ionicons name="flash" size={11} color={C.white} /><Text style={st.flashText}>Relámpago</Text></View>
        )}
        {p.tags.includes('peru') && <View style={st.peru}><PeFlag h={8} /><Text style={st.peruText}>Hecho en Perú</Text></View>}
        <Pressable hitSlop={8} onPress={() => dispatch({ type: 'fav', productId: p.id })} style={st.fav} accessibilityLabel="Favorito">
          <Ionicons name={fav ? 'heart' : 'heart-outline'} size={17} color={fav ? C.price : C.text} />
        </Pressable>
      </View>
      <View style={{ padding: 8, gap: 4 }}>
        <Text numberOfLines={2} style={st.title}>{p.title}</Text>
        <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 5, flexWrap: 'wrap' }}>
          <Text style={st.price}>{soles(p.price)}</Text>
          {sale === 'mayor' && <Text style={st.cu}>c/u</Text>}
          <Text style={st.old}>{soles(p.oldPrice)}</Text>
          <Text style={st.off}>-{discount(p)}%</Text>
        </View>
        {sale === 'ambos' && best && (
          <View style={st.tier}>
            <Text style={st.tierText} numberOfLines={1}>📦 Por mayor: {soles(best.price)}</Text>
          </View>
        )}
        {sale === 'mayor' && (
          <View style={[st.tier, st.onlyW]}>
            <Text style={[st.tierText, { color: C.white }]} numberOfLines={1}>SOLO POR MAYOR · mín. {p.tiers[0].min} und</Text>
          </View>
        )}
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Text style={st.meta}>{compact(p.sold)} vendidos</Text>
          {p.tags.includes('express') && (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}>
              <Ionicons name="flash" size={11} color={C.brandDark} />
              <Text style={[st.meta, { color: C.brandDark, fontWeight: '800' }]}>24h</Text>
            </View>
          )}
        </View>
        {store && (
          <Text style={st.store} numberOfLines={1}>
            <Ionicons name="location" size={10} color={C.sub} /> {store.gallery} · {store.level}
          </Text>
        )}
      </View>
    </Pressable>
  );
}

/** Grilla de 2 columnas que se adapta al ancho de la pantalla. */
export function ProductGrid({ products }: { products: Product[] }) {
  const { width } = useWindowDimensions();
  const w = Math.min(width, 520);
  const cardW = (w - 14 * 2 - 10) / 2;
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, paddingHorizontal: 14 }}>
      {products.map((p) => <ProductCard key={p.id} p={p} width={cardW} />)}
    </View>
  );
}

const st = StyleSheet.create({
  card: { backgroundColor: C.white, borderRadius: R.md, overflow: 'hidden' },
  flash: { position: 'absolute', left: 0, top: 8, backgroundColor: C.deal, flexDirection: 'row', alignItems: 'center', gap: 2, paddingHorizontal: 6, paddingVertical: 2, borderTopRightRadius: 4, borderBottomRightRadius: 4 },
  flashText: { color: C.white, fontSize: 10, fontWeight: '800' },
  peru: { position: 'absolute', left: 6, bottom: 6, flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: 'rgba(255,255,255,0.92)', borderRadius: 4, paddingHorizontal: 5, paddingVertical: 2 },
  peruText: { fontSize: 10, fontWeight: '700', color: C.text },
  fav: { position: 'absolute', right: 6, top: 6, width: 30, height: 30, borderRadius: 15, backgroundColor: 'rgba(255,255,255,0.9)', alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 13, color: C.text, lineHeight: 17 },
  price: { fontSize: 17, fontWeight: '900', color: C.price },
  old: { fontSize: 11, color: C.mute, textDecorationLine: 'line-through' },
  off: { fontSize: 11, color: C.price, fontWeight: '700' },
  tier: { backgroundColor: C.brandSoft, borderRadius: 4, paddingHorizontal: 5, paddingVertical: 2, alignSelf: 'flex-start' },
  onlyW: { backgroundColor: C.brandDeep },
  cu: { fontSize: 11, color: C.price, fontWeight: '700', marginLeft: -3 },
  tierText: { fontSize: 10.5, color: C.brandDeep, fontWeight: '700' },
  meta: { fontSize: 11, color: C.sub },
  store: { fontSize: 10.5, color: C.sub },
});
