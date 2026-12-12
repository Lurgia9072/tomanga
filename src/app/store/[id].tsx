import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { ProductGrid } from '../../components/ProductCard';
import { Badge, Button, Chip, Empty, Header } from '../../components/ui';
import { getMarket, getStore } from '../../data/catalog';
import { useStore } from '../../lib/store';
import { C, R } from '../../lib/theme';
import { compact } from '../../lib/utils';

const LEVELS = ['Piso 7', 'Piso 6', 'Piso 5', 'Piso 4', 'Piso 3', 'Piso 2', 'Piso 1', 'Sótano 1', 'Sótano 2'];

/** Mini mapa del edificio: muestra en qué piso o sótano está la tienda. */
function BuildingMap({ level }: { level: string }) {
  return (
    <View style={st.building}>
      {LEVELS.map((l) => {
        const on = l === level;
        const under = l.startsWith('Sótano');
        return (
          <View key={l} style={[st.floor, under && { backgroundColor: '#EEEDE6' }, l === 'Sótano 1' && { borderTopWidth: 3, borderTopColor: C.brandDeep }, on && st.floorOn]}>
            <Text style={[st.floorText, on && { color: C.white, fontWeight: '900' }]}>{l}</Text>
            {on && <Text style={{ fontSize: 11 }}>📍</Text>}
          </View>
        );
      })}
    </View>
  );
}

export default function StoreScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { s, dispatch, allProducts } = useStore();
  const [tab, setTab] = useState<'all' | 'mayoreo' | 'nuevo'>('all');
  const store = getStore(id);
  if (!store) return (<View style={{ flex: 1 }}><Header title="Tienda" /><Empty icon="storefront-outline" title="Tienda no encontrada" text="Puede que haya cerrado." /></View>);

  const market = getMarket(store.market);
  const following = s.following.includes(store.id);
  const products = allProducts.filter((p) => p.store === store.id && (tab === 'all' || p.tags.includes(tab)));

  return (
    <View style={{ flex: 1 }}>
      <Header title={store.name} />
      <ScrollView contentContainerStyle={{ paddingBottom: 30 }}>
        <View style={st.hero}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <View style={[st.logo, { backgroundColor: store.color }]}><Text style={{ fontSize: 32 }}>{store.logo}</Text></View>
            <View style={{ flex: 1 }}>
              <Text style={st.name}>{store.name} {store.verified && <Ionicons name="checkmark-circle" size={16} color={C.blue} />}</Text>
              <Text style={st.meta}>{market.short} · Desde {store.since}</Text>
              <View style={{ flexDirection: 'row', gap: 5, marginTop: 5 }}>
                {store.wholesale && <Badge text="MAYORISTA" color={C.white} fg={C.brandDeep} />}
                {store.madeInPeru && <Badge text="FABRICANTE 🇵🇪" color={C.white} fg={C.deal} />}
              </View>
            </View>
          </View>
          <View style={st.stats}>
            {[[`${store.rating}`, 'Calificación'], [compact(store.sales), 'Ventas'], [compact(store.followers + (following ? 1 : 0)), 'Seguidores'], [`${store.responseMin} min`, 'Responde']].map(([v, l]) => (
              <View key={l} style={{ alignItems: 'center', flex: 1 }}>
                <Text style={st.statV}>{v}</Text><Text style={st.statL}>{l}</Text>
              </View>
            ))}
          </View>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <Button title={following ? 'Siguiendo' : 'Seguir tienda'} icon={following ? 'checkmark' : 'add'} variant={following ? 'outline' : 'primary'} style={{ flex: 1 }} small onPress={() => dispatch({ type: 'follow', storeId: store.id })} />
            <Button title="WhatsApp" icon="logo-whatsapp" variant="outline" style={{ flex: 1 }} small />
          </View>
        </View>

        {/* Ubicación física */}
        <View style={st.block}>
          <Text style={st.h}>📍 Cómo encontrar la tienda</Text>
          <View style={{ flexDirection: 'row', gap: 14 }}>
            <View style={{ flex: 1, gap: 8 }}>
              <Info label="Mercado" value={market.name} />
              <Info label="Galería" value={store.gallery} />
              <Info label="Nivel" value={store.level} highlight />
              <Info label="Stand" value={store.stand} highlight />
              <Info label="Referencia" value={store.reference} />
            </View>
            <BuildingMap level={store.level} />
          </View>
          <View style={st.tip}>
            <Ionicons name="bulb-outline" size={16} color={C.brandDeep} />
            <Text style={{ flex: 1, fontSize: 12, color: C.brandInk }}>¿No quieres ir? Compra aquí y elige <Text style={{ fontWeight: '800' }}>Recojo en tienda</Text>: te lo tienen listo y empaquetado.</Text>
          </View>
        </View>

        <View style={{ flexDirection: 'row', gap: 8, paddingHorizontal: 14, paddingVertical: 12 }}>
          <Chip label="Todos" active={tab === 'all'} onPress={() => setTab('all')} />
          <Chip label="Por mayor" active={tab === 'mayoreo'} onPress={() => setTab('mayoreo')} />
          <Chip label="Nuevos" active={tab === 'nuevo'} onPress={() => setTab('nuevo')} />
        </View>
        {products.length ? <ProductGrid products={products} /> : <Empty icon="shirt-outline" title="Sin productos aquí" text="Prueba con otro filtro." />}
      </ScrollView>
    </View>
  );
}

function Info({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <View>
      <Text style={{ fontSize: 11, color: C.sub }}>{label}</Text>
      <Text style={{ fontSize: 13.5, color: highlight ? C.deal : C.text, fontWeight: highlight ? '900' : '600' }}>{value}</Text>
    </View>
  );
}

const st = StyleSheet.create({
  hero: { backgroundColor: C.brand, padding: 16, gap: 14 },
  logo: { width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center', borderWidth: 3, borderColor: C.white },
  name: { fontSize: 19, fontWeight: '900', color: C.brandInk },
  meta: { fontSize: 12, color: C.brandInk },
  stats: { flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.6)', borderRadius: R.md, paddingVertical: 10 },
  statV: { fontWeight: '900', fontSize: 15, color: C.brandInk },
  statL: { fontSize: 11, color: C.brandDeep },
  block: { backgroundColor: C.white, margin: 12, marginBottom: 0, borderRadius: R.lg, padding: 14 },
  h: { fontWeight: '900', fontSize: 15, color: C.text, marginBottom: 12 },
  building: { width: 112, borderWidth: 2, borderColor: C.text, borderRadius: 6, overflow: 'hidden' },
  floor: { height: 22, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 6, borderBottomWidth: 1, borderBottomColor: C.border, backgroundColor: C.white },
  floorOn: { backgroundColor: C.deal },
  floorText: { fontSize: 10.5, color: C.sub },
  tip: { flexDirection: 'row', gap: 8, backgroundColor: C.brandSoft, borderRadius: R.md, padding: 10, marginTop: 14 },
});
