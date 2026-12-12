import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { ProductImage } from '../../components/ProductCard';
import { SellerHeader } from '../../components/SellerHeader';
import { Badge, Button, Empty } from '../../components/ui';
import { useStore } from '../../lib/store';
import { C, R } from '../../lib/theme';
import { saleType, soles, wholesaleTiers } from '../../lib/utils';

export default function SellerProducts() {
  const { s } = useStore();
  return (
    <View style={{ flex: 1 }}>
      <SellerHeader title="Catálogo" subtitle={s.sellerProducts.length === 1 ? '1 producto publicado' : `${s.sellerProducts.length} productos publicados`} action={{ icon: 'add', label: 'Publicar', onPress: () => router.push('/seller/new-product') }} />
      {s.sellerProducts.length === 0 ? (
        <Empty icon="shirt-outline" title="Aún no publicas productos" text="Publica tu primer producto en menos de 1 minuto, desde tu stand." action="Publicar producto" onAction={() => router.push('/seller/new-product')} />
      ) : (
        <ScrollView contentContainerStyle={{ padding: 12, gap: 10, paddingBottom: 30 }}>
          <View style={st.flash}>
            <Text style={{ fontWeight: '900', color: C.white }}>⚡ Ofertas relámpago del sábado</Text>
            <Text style={{ color: C.white, fontSize: 12, marginTop: 2 }}>Ofrece -30% por 24 h y aparece en la portada para miles de clientes.</Text>
          </View>
          {s.sellerProducts.map((p) => (
            <Pressable key={p.id} style={st.row} onPress={() => router.push(`/product/${p.id}`)}>
              <ProductImage p={p} size={70} radius={10} />
              <View style={{ flex: 1, gap: 3 }}>
                <Text numberOfLines={2} style={{ color: C.text }}>{p.title}</Text>
                <Text style={{ color: C.price, fontWeight: '900' }}>
                  {saleType(p) === 'mayor'
                    ? <>{soles(p.price)} c/u<Text style={{ color: C.brandDeep, fontSize: 12 }}>  · Solo por mayor (mín. {p.tiers[0].min})</Text></>
                    : <>{soles(p.price)}{saleType(p) === 'ambos' && <Text style={{ color: C.brandDeep, fontSize: 12 }}>  · Por mayor {soles(wholesaleTiers(p)[0].price)} ({wholesaleTiers(p)[0].min}+)</Text>}</>}
                </Text>
                <View style={{ flexDirection: 'row', gap: 6 }}>
                  <Badge text="ACTIVO" color={C.brandSoft2} fg={C.brandDeep} />
                  <Text style={{ fontSize: 11, color: C.sub }}>Stock {p.stock} · 0 vendidos</Text>
                </View>
              </View>
            </Pressable>
          ))}
          <Button title="Publicar otro producto" icon="add" onPress={() => router.push('/seller/new-product')} />
        </ScrollView>
      )}
    </View>
  );
}

const st = StyleSheet.create({
  flash: { backgroundColor: C.deal, borderRadius: R.lg, padding: 14 },
  row: { flexDirection: 'row', gap: 12, backgroundColor: C.white, borderRadius: R.lg, padding: 10, alignItems: 'center' },
});
