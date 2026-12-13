import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ProductImage } from '../../components/ProductCard';
import { CATEGORIES } from '../../data/catalog';
import { useStore } from '../../lib/store';
import { C, R } from '../../lib/theme';
import { soles } from '../../lib/utils';

export default function Categories() {
  const insets = useSafeAreaInsets();
  const { allProducts } = useStore();
  // Solo categorías con productos publicados.
  const cats = CATEGORIES.filter((c) => allProducts.some((p) => p.category === c.id));
  const [active, setActive] = useState(cats[0]?.id ?? CATEGORIES[0].id);
  const cat = cats.find((c) => c.id === active) ?? cats[0] ?? CATEGORIES[0];
  const top = allProducts.filter((p) => p.category === cat.id).sort((a, b) => b.sold - a.sold);

  return (
    <View style={{ flex: 1, backgroundColor: C.white }}>
      <View style={[st.head, { paddingTop: insets.top + 8 }]}>
        <Pressable style={st.search} onPress={() => router.push('/search')}>
          <Ionicons name="search" size={18} color={C.sub} />
          <Text style={{ color: C.mute }}>Buscar en categorías</Text>
        </Pressable>
      </View>
      <View style={{ flex: 1, flexDirection: 'row' }}>
        <ScrollView style={st.side} showsVerticalScrollIndicator={false}>
          {cats.map((c) => {
            const on = c.id === cat.id;
            return (
              <Pressable key={c.id} onPress={() => setActive(c.id)} style={[st.sideItem, on && st.sideOn]}>
                {on && <View style={st.sideBar} />}
                <Text style={{ fontSize: 18 }}>{c.emoji}</Text>
                <Text style={[st.sideText, on && { color: C.brandDeep, fontWeight: '900' }]}>{c.name}</Text>
              </Pressable>
            );
          })}
        </ScrollView>
        <ScrollView contentContainerStyle={{ padding: 12, paddingBottom: 40 }}>
          <Pressable style={st.banner} onPress={() => router.push({ pathname: '/search', params: { category: cat.id } })}>
            <View style={{ flex: 1 }}>
              <Text style={st.bannerTitle}>Todo en {cat.name}</Text>
              <Text style={st.bannerSub}>Precios de mayorista, envío en 24 h</Text>
            </View>
            <Text style={{ fontSize: 40 }}>{cat.emoji}</Text>
          </Pressable>
          <Text style={st.h}>Explora</Text>
          <View style={st.grid}>
            {cat.subs.map((sub) => (
              <Pressable key={sub.name} style={st.sub} onPress={() => router.push({ pathname: '/search', params: { category: cat.id, q: sub.q ?? sub.name } })}>
                <View style={st.subCircle}><Text style={{ fontSize: 28 }}>{sub.emoji}</Text></View>
                <Text style={st.subText} numberOfLines={1}>{sub.name}</Text>
              </Pressable>
            ))}
          </View>
          {top.length > 0 && (
            <>
              <Text style={st.h}>🔥 Lo más vendido</Text>
              {top.map((p, i) => (
                <Pressable key={p.id} style={st.row} onPress={() => router.push(`/product/${p.id}`)}>
                  <Text style={[st.rank, i < 3 && { backgroundColor: C.deal, color: C.white }]}>{i + 1}</Text>
                  <ProductImage p={p} size={60} radius={8} />
                  <View style={{ flex: 1 }}>
                    <Text numberOfLines={2} style={{ fontSize: 13, color: C.text }}>{p.title}</Text>
                    <Text style={{ color: C.price, fontWeight: '900', marginTop: 2 }}>{soles(p.price)}</Text>
                  </View>
                </Pressable>
              ))}
            </>
          )}
        </ScrollView>
      </View>
    </View>
  );
}

const st = StyleSheet.create({
  head: { paddingHorizontal: 14, paddingBottom: 10, backgroundColor: C.white, borderBottomWidth: 1, borderBottomColor: C.border },
  search: { flexDirection: 'row', alignItems: 'center', gap: 8, height: 40, borderRadius: R.pill, backgroundColor: C.bg, paddingHorizontal: 14 },
  side: { width: 96, flexGrow: 0, backgroundColor: C.bg },
  sideItem: { alignItems: 'center', paddingVertical: 13, gap: 3 },
  sideOn: { backgroundColor: C.white },
  sideBar: { position: 'absolute', left: 0, top: 12, bottom: 12, width: 4, borderRadius: 2, backgroundColor: C.brand },
  sideText: { fontSize: 12, color: C.sub, fontWeight: '600' },
  banner: { flexDirection: 'row', alignItems: 'center', backgroundColor: C.brandSoft, borderRadius: R.md, padding: 14 },
  bannerTitle: { fontWeight: '900', fontSize: 16, color: C.brandInk },
  bannerSub: { fontSize: 12, color: C.brandDeep, marginTop: 2 },
  h: { fontWeight: '900', fontSize: 15, color: C.text, marginTop: 18, marginBottom: 10 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', rowGap: 14 },
  sub: { width: '33.33%', alignItems: 'center', gap: 6 },
  subCircle: { width: 62, height: 62, borderRadius: 31, backgroundColor: C.bg, alignItems: 'center', justifyContent: 'center' },
  subText: { fontSize: 12, color: C.text },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8 },
  rank: { width: 22, height: 22, borderRadius: 11, textAlign: 'center', lineHeight: 22, fontWeight: '900', fontSize: 12, backgroundColor: C.bg, color: C.sub, overflow: 'hidden' },
});
