import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ProductGrid } from '../components/ProductCard';
import { Chip, Empty } from '../components/ui';
import { CATEGORIES, MARKETS, SEARCH_TRENDS, type MarketId } from '../data/catalog';
import { useStore } from '../lib/store';
import { C, R } from '../lib/theme';
import { saleType } from '../lib/utils';

type Sort = 'relevance' | 'sold' | 'priceAsc' | 'priceDesc';
const SORTS: { id: Sort; label: string }[] = [
  { id: 'relevance', label: 'Relevancia' },
  { id: 'sold', label: 'Más vendidos' },
  { id: 'priceAsc', label: 'Precio ↑' },
  { id: 'priceDesc', label: 'Precio ↓' },
];

// Normaliza tildes para que "utiles" encuentre "útiles".
const norm = (x: string) => x.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

export default function Search() {
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ q?: string; category?: string }>();
  const { s, allProducts, product, storeOf } = useStore();
  const [q, setQ] = useState(params.q ?? '');
  const [category, setCategory] = useState<string | undefined>(params.category);
  const [market, setMarket] = useState<MarketId | undefined>();
  const [sort, setSort] = useState<Sort>('relevance');
  const [wholesale, setWholesale] = useState(false);
  const [express, setExpress] = useState(false);
  const [peru, setPeru] = useState(false);

  const searching = q.trim().length > 0 || !!category || !!market || wholesale || express || peru;

  const results = useMemo(() => {
    const words = norm(q).split(/\s+/).filter(Boolean);
    const list = allProducts.filter((p) => {
      const st = storeOf(p.store);
      const hay = norm(`${p.title} ${p.category} ${CATEGORIES.find((c) => c.id === p.category)?.name ?? ''} ${st?.name ?? ''}`);
      return (
        words.every((w) => hay.includes(w) || (w.endsWith('s') && hay.includes(w.slice(0, -1)))) &&
        (!category || p.category === category) &&
        (!market || st?.market === market) &&
        (!wholesale || saleType(p) !== 'menor') &&
        (!express || p.tags.includes('express')) &&
        (!peru || p.tags.includes('peru'))
      );
    });
    const sorted = [...list];
    if (sort === 'sold') sorted.sort((a, b) => b.sold - a.sold);
    if (sort === 'priceAsc') sorted.sort((a, b) => a.price - b.price);
    if (sort === 'priceDesc') sorted.sort((a, b) => b.price - a.price);
    return sorted;
  }, [q, category, market, sort, wholesale, express, peru, allProducts, storeOf]);

  return (
    <View style={{ flex: 1 }}>
      <View style={[st.head, { paddingTop: insets.top + 8 }]}>
        <Pressable hitSlop={10} onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}>
          <Ionicons name="chevron-back" size={24} color={C.brandInk} />
        </Pressable>
        <View style={st.input}>
          <Ionicons name="search" size={18} color={C.sub} />
          <TextInput
            value={q}
            onChangeText={setQ}
            autoFocus={!params.category}
            placeholder="¿Qué buscas hoy?"
            placeholderTextColor={C.mute}
            style={st.inputText}
            returnKeyType="search"
          />
          {q.length > 0 && <Pressable onPress={() => setQ('')} hitSlop={8}><Ionicons name="close-circle" size={18} color={C.mute} /></Pressable>}
        </View>
      </View>

      {!searching ? (
        <ScrollView contentContainerStyle={{ padding: 14, gap: 8 }}>
          <Text style={st.h}>🔥 Lo que más buscan</Text>
          <View style={st.wrap}>
            {SEARCH_TRENDS.map((t, i) => (
              <Pressable key={t} style={st.trend} onPress={() => setQ(t)}>
                {i < 3 && <Text style={{ color: C.deal, fontWeight: '900' }}>{i + 1}</Text>}
                <Text style={{ color: C.text }}>{t}</Text>
              </Pressable>
            ))}
          </View>
          <Text style={st.h}>Buscar por mercado</Text>
          <View style={st.wrap}>
            {MARKETS.map((m) => <Chip key={m.id} label={`${m.emoji} ${m.short}`} onPress={() => setMarket(m.id)} />)}
          </View>
          {s.recent.length > 0 && (
            <>
              <Text style={st.h}>Vistos recientemente</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
                {s.recent.map((id) => product(id)).filter(Boolean).map((p) => (
                  <Pressable key={p!.id} onPress={() => router.push(`/product/${p!.id}`)} style={[st.recent, { backgroundColor: p!.bg }]}>
                    <Text style={{ fontSize: 36 }}>{p!.emoji}</Text>
                  </Pressable>
                ))}
              </ScrollView>
            </>
          )}
        </ScrollView>
      ) : (
        <>
          <View style={st.filters}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingHorizontal: 12 }}>
              {SORTS.map((x) => <Chip key={x.id} label={x.label} active={sort === x.id} onPress={() => setSort(x.id)} />)}
              <Chip label="Por mayor" icon="cube-outline" active={wholesale} onPress={() => setWholesale(!wholesale)} />
              <Chip label="Llega hoy" icon="flash-outline" active={express} onPress={() => setExpress(!express)} />
              <Chip label="Hecho en Perú" active={peru} onPress={() => setPeru(!peru)} />
            </ScrollView>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingHorizontal: 12, paddingTop: 8 }}>
              <Chip label="Todas" active={!category} onPress={() => setCategory(undefined)} />
              {CATEGORIES.map((c) => <Chip key={c.id} label={`${c.emoji} ${c.name}`} active={category === c.id} onPress={() => setCategory(category === c.id ? undefined : c.id)} />)}
            </ScrollView>
            {market && (
              <View style={{ paddingHorizontal: 12, paddingTop: 8, flexDirection: 'row' }}>
                <Chip label={`📍 ${MARKETS.find((m) => m.id === market)?.short}  ✕`} active onPress={() => setMarket(undefined)} />
              </View>
            )}
          </View>
          <ScrollView contentContainerStyle={{ paddingVertical: 12, paddingBottom: 40 }}>
            <Text style={{ paddingHorizontal: 14, marginBottom: 10, color: C.sub, fontSize: 12 }}>{results.length} resultados</Text>
            {results.length ? (
              <ProductGrid products={results} />
            ) : (
              <Empty icon="search-outline" title="No encontramos eso" text="Prueba con otra palabra o quita algún filtro. Cada semana se suman nuevas tiendas de Gamarra." />
            )}
          </ScrollView>
        </>
      )}
    </View>
  );
}

const st = StyleSheet.create({
  head: { backgroundColor: C.brand, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 10, paddingBottom: 10 },
  input: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: C.white, borderRadius: R.pill, height: 42, paddingHorizontal: 14, borderWidth: 2, borderColor: C.brandDeep },
  inputText: { flex: 1, fontSize: 15, color: C.text, outlineStyle: 'none' } as object,
  h: { fontWeight: '900', fontSize: 15, color: C.text, marginTop: 10 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  trend: { flexDirection: 'row', gap: 6, backgroundColor: C.white, borderRadius: R.pill, paddingHorizontal: 13, paddingVertical: 8 },
  recent: { width: 74, height: 74, borderRadius: R.md, alignItems: 'center', justifyContent: 'center' },
  filters: { backgroundColor: C.white, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: C.border },
});
