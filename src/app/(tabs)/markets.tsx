import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Badge, Chip } from '../../components/ui';
import { MARKETS, STORES, type MarketId } from '../../data/catalog';
import { useStore } from '../../lib/store';
import { C, R } from '../../lib/theme';
import { compact } from '../../lib/utils';

/**
 * El problema que resuelve: en Gamarra o Mesa Redonda las mejores tiendas están en sótanos
 * o pisos altos y el cliente se cansa buscando. Aquí cada tienda muestra galería, piso y stand
 * exactos, y se puede comprar sin ir.
 */
export default function Markets() {
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ market?: MarketId }>();
  const { s, dispatch } = useStore();
  const [market, setMarket] = useState<MarketId | 'all'>(params.market ?? 'all');
  const [onlyWholesale, setOnlyWholesale] = useState(false);

  // Si llega un mercado nuevo por parámetro (desde Inicio), se selecciona.
  const [lastParam, setLastParam] = useState(params.market);
  if (params.market !== lastParam) {
    setLastParam(params.market);
    if (params.market) setMarket(params.market);
  }

  const m = MARKETS.find((x) => x.id === market);
  const stores = STORES.filter((st) => (market === 'all' || st.market === market) && (!onlyWholesale || st.wholesale));

  return (
    <View style={{ flex: 1 }}>
      <View style={[st.head, { paddingTop: insets.top + 10 }]}>
        <Text style={st.title}>Mercados de Lima</Text>
        <Text style={st.sub}>Encuentra la tienda exacta: galería, piso y stand. Sin perderte.</Text>
      </View>
      <View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, padding: 12 }}>
          <Chip label="Todos" active={market === 'all'} onPress={() => setMarket('all')} />
          {MARKETS.map((x) => <Chip key={x.id} label={`${x.emoji} ${x.short}`} active={market === x.id} onPress={() => setMarket(x.id)} />)}
        </ScrollView>
      </View>

      <ScrollView contentContainerStyle={{ paddingHorizontal: 14, paddingBottom: 30, gap: 12 }}>
        {m && (
          <View style={[st.marketCard, { backgroundColor: m.color }]}>
            <Text style={{ fontSize: 40 }}>{m.emoji}</Text>
            <View style={{ flex: 1 }}>
              <Text style={st.mName}>{m.name}</Text>
              <Text style={st.mMeta}>{m.district} · {m.specialty}</Text>
              <Text style={st.mMeta}>{m.stores.toLocaleString('es-PE')} tiendas · {STORES.filter((x) => x.market === m.id).length} en Tomanga</Text>
            </View>
          </View>
        )}

        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Text style={{ fontWeight: '800', color: C.text }}>{stores.length} tiendas</Text>
          <Chip label="Solo mayoristas" icon="cube-outline" active={onlyWholesale} onPress={() => setOnlyWholesale(!onlyWholesale)} />
        </View>

        {stores.map((x) => {
          const following = s.following.includes(x.id);
          const mk = MARKETS.find((y) => y.id === x.market)!;
          return (
            <Pressable key={x.id} style={st.store} onPress={() => router.push(`/store/${x.id}`)}>
              <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
                <View style={[st.logo, { backgroundColor: x.color }]}><Text style={{ fontSize: 26 }}>{x.logo}</Text></View>
                <View style={{ flex: 1, gap: 2 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
                    <Text style={st.storeName} numberOfLines={1}>{x.name}</Text>
                    {x.verified && <Ionicons name="checkmark-circle" size={15} color={C.blue} />}
                  </View>
                  <Text style={st.meta}>⭐ {x.rating} · {compact(x.sales)} ventas · {compact(x.followers)} seguidores</Text>
                  <View style={{ flexDirection: 'row', gap: 5, marginTop: 2 }}>
                    {x.wholesale && <Badge text="MAYORISTA" color={C.brandSoft2} fg={C.brandDeep} />}
                    {x.madeInPeru && <Badge text="FABRICANTE 🇵🇪" color="#FFF1E6" fg={C.deal} />}
                  </View>
                </View>
                <Pressable
                  onPress={() => dispatch({ type: 'follow', storeId: x.id })}
                  style={[st.follow, following && { backgroundColor: C.bg, borderColor: C.border }]}
                >
                  <Text style={[st.followText, following && { color: C.sub }]}>{following ? 'Siguiendo' : '+ Seguir'}</Text>
                </Pressable>
              </View>
              {/* Ubicación exacta */}
              <View style={st.loc}>
                <Ionicons name="location" size={16} color={C.brandDeep} />
                <View style={{ flex: 1 }}>
                  <Text style={st.locMain}>{mk.short} · {x.gallery} · <Text style={{ color: C.deal }}>{x.level}</Text> · Stand {x.stand}</Text>
                  <Text style={st.locRef}>{x.reference}</Text>
                </View>
              </View>
              <View style={{ flexDirection: 'row', gap: 14 }}>
                <Text style={st.small}><Ionicons name="time-outline" size={12} /> Responde en ~{x.responseMin} min</Text>
                <Text style={st.small}><Ionicons name="paper-plane-outline" size={12} /> {x.ships}</Text>
              </View>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const st = StyleSheet.create({
  head: { backgroundColor: C.brand, paddingHorizontal: 16, paddingBottom: 14 },
  title: { fontSize: 22, fontWeight: '900', color: C.brandInk },
  sub: { fontSize: 13, color: C.brandInk, marginTop: 2 },
  marketCard: { flexDirection: 'row', gap: 12, alignItems: 'center', borderRadius: R.lg, padding: 14 },
  mName: { fontWeight: '900', fontSize: 16, color: C.text },
  mMeta: { fontSize: 12, color: C.sub, marginTop: 2 },
  store: { backgroundColor: C.white, borderRadius: R.lg, padding: 14, gap: 10 },
  logo: { width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center' },
  storeName: { fontWeight: '900', fontSize: 15, color: C.text, flexShrink: 1 },
  meta: { fontSize: 12, color: C.sub },
  follow: { borderWidth: 1.5, borderColor: C.brandDeep, borderRadius: R.pill, paddingHorizontal: 12, paddingVertical: 6 },
  followText: { fontWeight: '800', color: C.brandDeep, fontSize: 12 },
  loc: { flexDirection: 'row', gap: 8, backgroundColor: C.brandSoft, borderRadius: R.md, padding: 10 },
  locMain: { fontWeight: '800', color: C.text, fontSize: 13 },
  locRef: { fontSize: 12, color: C.sub, marginTop: 2 },
  small: { fontSize: 11.5, color: C.sub },
});
