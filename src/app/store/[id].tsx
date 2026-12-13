import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { ProductGrid } from '../../components/ProductCard';
import { Badge, Button, Chip, Empty, Header, StoreLogo } from '../../components/ui';
import { BuildingMap } from '../../components/BuildingMap';
import { getMarket, mapsUrl, storeArea } from '../../data/catalog';
import { useStore } from '../../lib/store';
import { C, R } from '../../lib/theme';
import { compact } from '../../lib/utils';

export default function StoreScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { s, dispatch, allProducts, storeOf } = useStore();
  const [tab, setTab] = useState<'all' | 'mayoreo' | 'nuevo'>('all');
  const store = storeOf(id);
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
            <StoreLogo uri={store.logoUri} emoji={store.logo} color={store.color} name={store.name} size={64} style={st.logo} />
            <View style={{ flex: 1 }}>
              <Text style={st.name}>{store.name} {store.verified && <Ionicons name="checkmark-circle" size={16} color={C.blue} />}</Text>
              <Text style={st.meta}>{storeArea(store)} · Desde {store.since}</Text>
              <View style={{ flexDirection: 'row', gap: 5, marginTop: 5 }}>
                {store.wholesale && <Badge text="MAYORISTA" color={C.white} fg={C.brandDeep} />}
                {store.madeInPeru && <Badge text="FABRICANTE" flag color={C.white} fg={C.deal} />}
              </View>
            </View>
          </View>
          <View style={st.stats}>
            {[[`${store.rating}`, 'Calificación'], [compact(store.sales), 'Ventas'], [compact(store.followers + (following ? 1 : 0)), 'Seguidores'], [`${store.since}`, 'Desde']].map(([v, l]) => (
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
              {!!market && <Info label="Mercado" value={market.name} />}
              {!!store.address && <Info label="Dirección" value={[store.address, !market && store.area].filter(Boolean).join(", ")} />}
              {!!store.gallery && <Info label="Galería o centro comercial" value={store.gallery} />}
              {!!store.gallery && !!store.level && <Info label="Nivel" value={store.level} highlight />}
              {!!store.stand && <Info label="Stand" value={store.stand} highlight />}
              {!!store.reference && <Info label="Referencia" value={store.reference} />}
            </View>
            {!!store.gallery && !!store.level && <BuildingMap level={store.level} />}
          </View>
          <Pressable style={st.mapsBtn} onPress={() => Linking.openURL(mapsUrl(store))}>
            <Ionicons name="map-outline" size={16} color={C.brandDeep} />
            <Text style={{ fontWeight: '800', color: C.brandDeep }}>Cómo llegar en Google Maps</Text>
          </Pressable>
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
  logo: { borderWidth: 3, borderColor: C.white },
  name: { fontSize: 19, fontWeight: '900', color: C.brandInk },
  meta: { fontSize: 12, color: C.brandInk },
  stats: { flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.6)', borderRadius: R.md, paddingVertical: 10 },
  statV: { fontWeight: '900', fontSize: 15, color: C.brandInk },
  statL: { fontSize: 11, color: C.brandDeep },
  block: { backgroundColor: C.white, margin: 12, marginBottom: 0, borderRadius: R.lg, padding: 14 },
  h: { fontWeight: '900', fontSize: 15, color: C.text, marginBottom: 12 },
  tip: { flexDirection: 'row', gap: 8, backgroundColor: C.brandSoft, borderRadius: R.md, padding: 10, marginTop: 14 },
  mapsBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, borderWidth: 1, borderColor: C.brand, borderRadius: R.pill, paddingVertical: 10, marginTop: 12 },
});
